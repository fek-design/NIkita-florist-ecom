import Fastify, { type FastifyError, type FastifyInstance } from "fastify";
import { sql } from "drizzle-orm";
import { registerCatalogRoutes } from "./catalog/routes.js";
import type { Db } from "./catalog/queries.js";
import { getDb } from "./db/index.js";
import { checkHealth } from "./lib/health.js";
import { isAuthorisedJobCall } from "./lib/job-auth.js";
import { registerPaymentRoutes } from "./payments/routes.js";
import { registerCheckoutRoutes } from "./orders/checkout.js";
import { expirePendingOrders } from "./orders/expire.js";
import { morningJob, retryEmails } from "./jobs/scheduled.js";
import { sendPaidOrderEmails, type Mailer } from "./email/order-emails.js";
import { smtpMailer, smtpSettingsFromEnv } from "./email/mailer.js";
import { registerOrderRoutes } from "./orders/routes.js";
import { registerAuthRoutes } from "./admin/auth.js";
import { registerShopRoutes } from "./shop/routes.js";
import { registerAdminOrderRoutes } from "./admin/orders.js";
import { registerTillRoutes } from "./admin/till.js";
import { registerOccasionAdminRoutes } from "./admin/occasions.js";
import { registerSettingsRoutes } from "./admin/settings.js";
import { queueSlips, registerCloudPrntRoutes } from "./print/cloudprnt.js";
import { stripeProvider, type PaymentProvider } from "./payments/provider.js";
import { ipCheckMode, type IpList } from "./payments/stripe-ips.js";

export type AppOptions = {
  logger?: boolean;
  /** Replaced in tests; by default runs `select 1` against the database. */
  pingDatabase?: () => Promise<unknown>;
  /** Replaced in tests; by default read from JOB_SECRET. */
  jobSecret?: string;
  /** Replaced in tests with the test database; by default the real one. */
  getDatabase?: () => Db;
  /** Replaced in tests to fix "today"; by default the current time. */
  now?: () => Date;
  /** Replaced in tests; by default read from STRIPE_WEBHOOK_SECRET. */
  stripeWebhookSecret?: string;
  /** Called with orders that became paid; emails hook in here (task 5.1). */
  onPaid?: (orderIds: number[]) => Promise<void>;
  /** Replaced in tests; by default fetched from Stripe and cached. */
  getStripeIps?: (now: number) => Promise<IpList | null>;
  /** Replaced in tests; by default read from STRIPE_WEBHOOK_IP_CHECK. */
  stripeIpCheck?: "report" | "enforce" | "off";
  /** Replaced in tests; by default Stripe with STRIPE_SECRET_KEY. */
  paymentProvider?: PaymentProvider | null;
  /** Replaced in tests; by default CHECKOUT_LIMIT. */
  checkoutLimit?: { max: number; windowMs: number };
  /** The shop's address for Stripe's return links; FRONTEND_URL. */
  frontendUrl?: string;
  /** Replaced in tests; by default SMTP from the SMTP_* variables. */
  mailer?: Mailer | null;
  /** Where order slips go in tests; otherwise her "orders go to" (DD-44). */
  ownerEmail?: string;
  /** The Star printer's password; by default PRINTER_SECRET. Empty: no printer. */
  printerSecret?: string;
};

/**
 * Adds every route to a Fastify instance. `server.ts` calls it on the real
 * server; `buildApp` below calls it for tests.
 */
export function registerRoutes(
  app: FastifyInstance,
  options: AppOptions = {},
): FastifyInstance {
  const pingDatabase =
    options.pingDatabase ?? (() => getDb().execute(sql`select 1`));

  // Security headers on every answer (fix/security-headers, 8 Dec). The API
  // answers JSON, photos and the printable slip pages, which carry only
  // inline styles and images: nothing may run as a script, nothing load from
  // elsewhere, and only the shop's own pages may frame them (the back office
  // prints a slip through a hidden iframe). The frontend sends its own policy
  // for the pages around them.
  app.addHook("onSend", async (_request, reply, payload) => {
    reply.header(
      "Content-Security-Policy",
      "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'",
    );
    reply.header("X-Content-Type-Options", "nosniff");
    reply.header("Referrer-Policy", "no-referrer");
    return payload;
  });

  // Server errors never reach the visitor in detail: a failed query's message
  // contains the SQL. The full error, including Postgres's own reason (the
  // driver error behind Drizzle's wrapper), goes to the log only.
  // Client errors such as validation (400) keep their message.
  app.setErrorHandler<FastifyError>((error, request, reply) => {
    const status =
      typeof error.statusCode === "number" && error.statusCode >= 400
        ? error.statusCode
        : 500;
    if (status >= 500) {
      request.log.error(
        { err: error, cause: (error as { cause?: unknown }).cause },
        "request failed",
      );
      return reply.code(status).send({ error: "internal error" });
    }
    return reply.code(status).send({
      statusCode: status,
      error: error.name,
      message: error.message,
    });
  });

  app.get("/", async () => ({ service: "backend" }));

  registerCatalogRoutes(app, options.getDatabase ?? getDb, options.now);
  registerOrderRoutes(app, options.getDatabase ?? getDb);
  const secretKey = process.env.STRIPE_SECRET_KEY ?? "";
  registerCheckoutRoutes(
    app,
    options.getDatabase ?? getDb,
    {
      provider:
        options.paymentProvider !== undefined
          ? options.paymentProvider
          : secretKey
            ? stripeProvider(secretKey)
            : null,
      frontendUrl:
        options.frontendUrl ??
        process.env.FRONTEND_URL ??
        "http://localhost:3000",
      limit: options.checkoutLimit,
    },
    options.now,
  );
  const printerSecret =
    options.printerSecret ?? process.env.PRINTER_SECRET ?? "";

  // A paid web order and a phone order get the same slip: the buyer's
  // confirmation and her slip by email, and the slip to the printer when
  // there is one (DD-16, DD-42).
  const slipsFor = async (ids: number[]) => {
    const smtp = smtpSettingsFromEnv();
    const mailer =
      options.mailer !== undefined
        ? options.mailer
        : smtp
          ? smtpMailer(smtp)
          : null;
    await sendPaidOrderEmails(
      (options.getDatabase ?? getDb)(),
      mailer,
      ids,
      // Slips go to her "orders go to" address (DD-44); tests override.
      {
        ownerEmail: options.ownerEmail,
        siteUrl:
          options.frontendUrl ??
          process.env.FRONTEND_URL ??
          "http://localhost:3000",
      },
      options.now?.() ?? new Date(),
    );
    if (printerSecret) {
      await queueSlips(
        (options.getDatabase ?? getDb)(),
        ids,
        "slip",
        options.now?.() ?? new Date(),
      );
    }
  };

  registerPaymentRoutes(
    app,
    options.getDatabase ?? getDb,
    {
      webhookSecret:
        options.stripeWebhookSecret ?? process.env.STRIPE_WEBHOOK_SECRET ?? "",
      onPaid: options.onPaid ?? slipsFor,
      ipCheck:
        options.stripeIpCheck ??
        ipCheckMode(process.env.STRIPE_WEBHOOK_IP_CHECK),
      getStripeIps: options.getStripeIps,
      isLocal: !process.env.VERCEL,
    },
    options.now,
  );

  // The owner's back office (change owner-back-office).
  const smtp = smtpSettingsFromEnv();
  const adminMailer =
    options.mailer !== undefined
      ? options.mailer
      : smtp
        ? smtpMailer(smtp)
        : null;
  const authOptions = {
    getDatabase: options.getDatabase ?? getDb,
    mailer: adminMailer,
    frontendUrl:
      options.frontendUrl ??
      process.env.FRONTEND_URL ??
      "http://localhost:3000",
    now: options.now,
  };
  registerAuthRoutes(app, authOptions);
  registerShopRoutes(app, authOptions);
  registerAdminOrderRoutes(app, { ...authOptions, printerSecret });
  registerTillRoutes(app, { ...authOptions, afterPlaced: slipsFor });
  registerOccasionAdminRoutes(app, authOptions);
  registerSettingsRoutes(app, authOptions);
  registerCloudPrntRoutes(app, {
    getDatabase: authOptions.getDatabase,
    now: options.now,
    printerSecret,
  });

  app.get("/health", async (request, reply) => {
    const result = await checkHealth(pingDatabase, (message) =>
      request.log.error(message),
    );
    return reply
      .code(result.status)
      .header("Cache-Control", "no-store")
      .send(result.body);
  });

  // Scheduled work, triggered by GitHub Actions (Vercel Hobby cron runs only
  // once a day). Only callers holding JOB_SECRET may start a job.
  const jobs: Record<string, () => Promise<unknown>> = {
    ping: async () => ({ ok: true }),
    "expire-orders": async () => ({
      expired: await expirePendingOrders(
        (options.getDatabase ?? getDb)(),
        options.now?.() ?? new Date(),
      ),
    }),
    "retry-emails": async () =>
      retryEmails(
        authOptions.getDatabase(),
        adminMailer,
        options.now?.() ?? new Date(),
      ),
    // About 06:30 Danish time (05:30 UTC in winter).
    morning: async () =>
      morningJob(
        authOptions.getDatabase(),
        { mailer: adminMailer, printer: printerSecret !== "" },
        options.now?.() ?? new Date(),
      ),
  };

  app.post<{ Params: { name: string } }>(
    "/jobs/:name",
    async (request, reply) => {
      const secret = options.jobSecret ?? process.env.JOB_SECRET ?? "";
      if (!isAuthorisedJobCall(request.headers.authorization, secret)) {
        return reply.code(401).send({ error: "unauthorised" });
      }
      const job = jobs[request.params.name];
      if (!job) {
        return reply.code(404).send({ error: "unknown job" });
      }
      const result = await job();
      return { job: request.params.name, result };
    },
  );

  return app;
}

/**
 * Builds the API without starting it, so tests can send requests with
 * `app.inject()`.
 */
export function buildApp(options: AppOptions = {}): FastifyInstance {
  return registerRoutes(Fastify({ logger: options.logger ?? false }), options);
}
