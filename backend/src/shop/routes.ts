// Her details (spec shop-details, DD-44): public for the website, edited in
// "Butiksoplysninger", every change announced to her login email; the login
// email itself changes only after a fresh passkey and a code to the new
// address, with a notice to the old one.
import type { FastifyInstance } from "fastify";
import { eq } from "drizzle-orm";
import { owner, shopDetails } from "../db/schema.js";
import {
  passkeyIsFresh,
  requireOwner,
  sendCode,
  useCode,
  type AuthOptions,
} from "../admin/auth.js";
import { escapeHtml } from "../email/order-emails.js";
import { getShopDetails, type ShopDetails } from "./details.js";

const PUBLIC_CACHE = "public, s-maxage=60, stale-while-revalidate=300";

const LABELS: Record<keyof ShopDetails, string> = {
  name: "Navn",
  street: "Adresse",
  postcode: "Postnummer",
  town: "By",
  phone: "Telefon",
  email: "E-mail",
  cvr: "CVR-nr.",
  facebookUrl: "Facebook",
  ordersEmail: "Ordrer sendes til",
};

const email = {
  type: "string",
  minLength: 3,
  maxLength: 200,
  pattern: "^[^\\s@]+@[^\\s@]+$",
} as const;
const text = { type: "string", minLength: 1, maxLength: 200 } as const;

const detailsSchema = {
  type: "object",
  required: [
    "name",
    "street",
    "postcode",
    "town",
    "phone",
    "email",
    "cvr",
    "facebookUrl",
    "ordersEmail",
  ],
  additionalProperties: false,
  properties: {
    name: text,
    street: text,
    postcode: { type: "string", pattern: "^[0-9]{4}$" },
    town: text,
    phone: { type: "string", minLength: 8, maxLength: 30 },
    email,
    cvr: {
      anyOf: [{ type: "null" }, { type: "string", pattern: "^[0-9]{8}$" }],
    },
    facebookUrl: {
      anyOf: [
        { type: "null" },
        {
          type: "string",
          pattern: "^https://(www\\.)?facebook\\.com/.+",
          maxLength: 300,
        },
      ],
    },
    ordersEmail: email,
  },
} as const;

/** What the website may show: everything but where order slips go. */
function publicDetails(shop: ShopDetails) {
  return {
    name: shop.name,
    street: shop.street,
    postcode: shop.postcode,
    town: shop.town,
    phone: shop.phone,
    email: shop.email,
    cvr: shop.cvr,
    facebookUrl: shop.facebookUrl,
  };
}

export function registerShopRoutes(app: FastifyInstance, options: AuthOptions) {
  const now = options.now ?? (() => new Date());
  const db = () => options.getDatabase();
  const guard = requireOwner(options);

  app.get("/shop", async (_request, reply) => {
    const shop = await getShopDetails(db());
    return reply
      .header("Cache-Control", PUBLIC_CACHE)
      .send(publicDetails(shop));
  });

  app.get("/vaerksted/shop", { preHandler: guard }, async (_request, reply) => {
    const shop = await getShopDetails(db());
    const [account] = await db()
      .select({ loginEmail: owner.loginEmail })
      .from(owner);
    return reply
      .header("Cache-Control", "no-store")
      .send({ ...shop, loginEmail: account?.loginEmail ?? "" });
  });

  app.put<{ Body: ShopDetails }>(
    "/vaerksted/shop",
    { preHandler: guard, schema: { body: detailsSchema } },
    async (request, reply) => {
      const at = now();
      const before = await getShopDetails(db());
      const after: ShopDetails = {
        ...request.body,
        name: request.body.name.trim(),
        street: request.body.street.trim(),
        town: request.body.town.trim(),
        phone: request.body.phone.trim(),
        email: request.body.email.trim(),
        ordersEmail: request.body.ordersEmail.trim(),
      };
      const changed = (Object.keys(LABELS) as (keyof ShopDetails)[]).filter(
        (key) => (before[key] ?? null) !== (after[key] ?? null),
      );
      if (changed.length === 0) return reply.send({ ...after, changed: [] });

      await db()
        .insert(shopDetails)
        .values({ id: 1, ...after, updatedAt: at })
        .onConflictDoUpdate({
          target: shopDetails.id,
          set: { ...after, updatedAt: at },
        });

      // Spec: every change is announced to her login email.
      const [account] = await db()
        .select({ loginEmail: owner.loginEmail })
        .from(owner);
      if (account && options.mailer) {
        const lines = changed.map(
          (key) =>
            `${LABELS[key]}: ${before[key] ?? "(tom)"} → ${after[key] ?? "(tom)"}`,
        );
        await options.mailer
          .send({
            to: account.loginEmail,
            subject: "Dine butiksoplysninger er ændret",
            text: `Disse oplysninger blev ændret ${at.toISOString().slice(0, 16).replace("T", " ")} (UTC):\n\n${lines.join("\n")}\n\nVar det ikke dig, så log ind og ret dem, og skift din adgangskode.`,
            html: `<p>Disse oplysninger blev ændret:</p><ul>${lines.map((l) => `<li>${escapeHtml(l)}</li>`).join("")}</ul><p>Var det ikke dig, så log ind og ret dem, og skift din adgangskode.</p>`,
          })
          .catch((error) =>
            request.log.error({ err: error }, "change notice not sent"),
          );
      }
      return reply.send({ ...after, changed });
    },
  );

  // Changing the login email: a fresh passkey, then a code to the new address.
  app.post<{ Body: { newEmail: string } }>(
    "/vaerksted/login-email/start",
    {
      preHandler: guard,
      schema: {
        body: {
          type: "object",
          required: ["newEmail"],
          additionalProperties: false,
          properties: { newEmail: email },
        },
      },
    },
    async (request, reply) => {
      const at = now();
      if (!passkeyIsFresh(request, at)) {
        return reply
          .code(403)
          .send({ error: "confirm with your passkey first" });
      }
      const newEmail = request.body.newEmail.trim();
      const sent = await sendCode(
        db(),
        options,
        newEmail,
        "email_change",
        at,
        newEmail,
      );
      if (!sent) return reply.code(429).send({ error: "too many codes" });
      return reply.send({ codeSent: true });
    },
  );

  app.post<{ Body: { code: string } }>(
    "/vaerksted/login-email/confirm",
    {
      preHandler: guard,
      schema: {
        body: {
          type: "object",
          required: ["code"],
          additionalProperties: false,
          properties: { code: { type: "string", maxLength: 12 } },
        },
      },
    },
    async (request, reply) => {
      const at = now();
      if (!passkeyIsFresh(request, at)) {
        return reply
          .code(403)
          .send({ error: "confirm with your passkey first" });
      }
      const row = await useCode(
        db(),
        "email_change",
        request.body.code.trim(),
        at,
      );
      if (!row?.newEmail)
        return reply.code(401).send({ error: "wrong or expired code" });
      const [account] = await db()
        .select({ loginEmail: owner.loginEmail })
        .from(owner);
      await db()
        .update(owner)
        .set({ loginEmail: row.newEmail, updatedAt: at })
        .where(eq(owner.id, 1));
      if (account && options.mailer) {
        await options.mailer
          .send({
            to: account.loginEmail,
            subject: "Din login-e-mail til butikken er ændret",
            text: `Login-e-mailen er ændret fra ${account.loginEmail} til ${row.newEmail}. Var det ikke dig, så kontakt den, der har sat butikken op, med det samme.`,
            html: `<p>Login-e-mailen er ændret fra ${escapeHtml(account.loginEmail)} til <strong>${escapeHtml(row.newEmail)}</strong>.</p><p>Var det ikke dig, så kontakt den, der har sat butikken op, med det samme.</p>`,
          })
          .catch((error) =>
            request.log.error({ err: error }, "email-change notice not sent"),
          );
      }
      return reply.send({ loginEmail: row.newEmail });
    },
  );
}
