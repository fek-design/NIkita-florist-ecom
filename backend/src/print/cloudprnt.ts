// Star CloudPRNT (spec order-printing; design.md decision 5; protocol from
// Star's CloudPRNT Protocol Guide 2.5): the printer polls with a POST, takes
// the job with a GET, and confirms it with a DELETE (or a GET with
// "delete" when told so). Jobs are PNG images (Felix, 1 Dec). The printer
// signs in with HTTP Basic: the password is PRINTER_SECRET, set on the
// printer's own settings page; the user name is not checked. Without the
// secret the endpoint is off (404) and nothing is queued.
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { and, asc, desc, eq, isNotNull, isNull, lt, or } from "drizzle-orm";
import type { Db } from "../catalog/queries.js";
import { printJobs, shopSettings } from "../db/schema.js";
import { loadOrders, slipContent } from "../email/order-emails.js";
import { sameHash, sha256 } from "../admin/secrets.js";
import { morningImage, slipImage } from "./slip-image.js";
import { ordersOn } from "../admin/orders.js";
import { danishLongDate } from "../email/order-emails.js";

/** A job handed out but not confirmed within this is offered again. */
const RESEND_AFTER_MS = 2 * 60_000;
/** The printer counts as connected when it polled this recently. */
export const CONNECTED_MS = 5 * 60_000;

export type PrintOptions = {
  getDatabase: () => Db;
  now?: () => Date;
  /** PRINTER_SECRET; empty = no printer, the endpoint is off. */
  printerSecret: string;
};

/** Queues one job per order; slips once per order, copies every time. */
export async function queueSlips(
  db: Db,
  orderIds: number[],
  kind: "slip" | "copy",
  at: Date = new Date(),
): Promise<number> {
  let queued = 0;
  for (const orderId of orderIds) {
    if (kind === "slip") {
      const [already] = await db
        .select({ id: printJobs.id })
        .from(printJobs)
        .where(and(eq(printJobs.orderId, orderId), eq(printJobs.kind, "slip")));
      if (already) continue; // never twice, e.g. when Stripe resends
    }
    await db.insert(printJobs).values({ kind, orderId, createdAt: at });
    queued++;
  }
  return queued;
}

/** Whether the printer polled within the last five minutes. */
export async function printerConnected(db: Db, at: Date): Promise<boolean> {
  const [row] = await db
    .select({ seen: shopSettings.printerSeenAt })
    .from(shopSettings);
  return !!row?.seen && at.getTime() - row.seen.getTime() < CONNECTED_MS;
}

function printerSignedIn(request: FastifyRequest, secret: string): boolean {
  const header = request.headers.authorization ?? "";
  if (!header.startsWith("Basic ")) return false;
  const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  const password = decoded.slice(decoded.indexOf(":") + 1);
  return sameHash(sha256(password), sha256(secret));
}

export function registerCloudPrntRoutes(
  app: FastifyInstance,
  options: PrintOptions,
) {
  const now = options.now ?? (() => new Date());
  const db = () => options.getDatabase();

  // 404 without a printer; 401 asks the printer for its user name and
  // password (it retries with them, per Star's guide).
  async function guard(request: FastifyRequest, reply: FastifyReply) {
    if (!options.printerSecret) return reply.code(404).send();
    if (!printerSignedIn(request, options.printerSecret)) {
      return reply
        .code(401)
        .header("WWW-Authenticate", 'Basic realm="cloudprnt"')
        .send();
    }
  }

  /** The oldest job not printed and not out with the printer right now. */
  async function waitingJob(at: Date) {
    const [job] = await db()
      .select()
      .from(printJobs)
      .where(
        and(
          isNull(printJobs.printedAt),
          or(
            isNull(printJobs.sentAt),
            lt(printJobs.sentAt, new Date(at.getTime() - RESEND_AFTER_MS)),
          ),
        ),
      )
      .orderBy(asc(printJobs.createdAt), asc(printJobs.id))
      .limit(1);
    return job ?? null;
  }

  async function jobFromToken(token: unknown) {
    if (typeof token !== "string" || !/^[0-9]{1,9}$/.test(token)) return null;
    const [job] = await db()
      .select()
      .from(printJobs)
      .where(and(eq(printJobs.id, Number(token)), isNull(printJobs.printedAt)));
    return job ?? null;
  }

  async function confirm(query: Record<string, unknown>, reply: FastifyReply) {
    const code = decodeURIComponent(String(query.code ?? ""));
    const job =
      (await jobFromToken(query.token)) ??
      // Older firmware sends no token: the job most recently handed out.
      (
        await db()
          .select()
          .from(printJobs)
          .where(and(isNull(printJobs.printedAt), isNotNull(printJobs.sentAt)))
          .orderBy(desc(printJobs.sentAt))
          .limit(1)
      )[0];
    if (job) {
      const ok = /^(2\d\d\b|OK\b)/i.test(code.trim());
      await db()
        .update(printJobs)
        // Printed; or offered again at the next poll (spec: a slip the
        // printer did not confirm is offered again).
        .set(ok ? { printedAt: now() } : { sentAt: null })
        .where(eq(printJobs.id, job.id));
    }
    return reply.code(200).send();
  }

  app.post("/cloudprnt", { preHandler: guard }, async (_request, reply) => {
    const at = now();
    await db().update(shopSettings).set({ printerSeenAt: at });
    const job = await waitingJob(at);
    return reply.send(
      job
        ? {
            jobReady: true,
            mediaTypes: ["image/png"],
            jobToken: String(job.id),
          }
        : { jobReady: false },
    );
  });

  app.get<{ Querystring: Record<string, string> }>(
    "/cloudprnt",
    { preHandler: guard },
    async (request, reply) => {
      if ("delete" in request.query) return confirm(request.query, reply);
      const at = now();
      const job =
        (await jobFromToken(request.query.token)) ?? (await waitingJob(at));
      if (!job) return reply.code(404).send();
      if (job.kind === "morning" && job.forDate) {
        const png = await morningSheet(db(), job.forDate, at);
        await db()
          .update(printJobs)
          .set({ sentAt: at })
          .where(eq(printJobs.id, job.id));
        return reply
          .header("Cache-Control", "no-store")
          .type("image/png")
          .send(png);
      }
      const [data] = job.orderId ? await loadOrders(db(), [job.orderId]) : [];
      if (!data) {
        // The order is gone: nothing to print, never offer it again.
        await db()
          .update(printJobs)
          .set({ printedAt: at })
          .where(eq(printJobs.id, job.id));
        return reply.code(404).send();
      }
      const png = await slipImage(slipContent(data), job.kind === "copy");
      await db()
        .update(printJobs)
        .set({ sentAt: at })
        .where(eq(printJobs.id, job.id));
      return reply
        .header("Cache-Control", "no-store")
        .type("image/png")
        .send(png);
    },
  );

  app.delete<{ Querystring: Record<string, string> }>(
    "/cloudprnt",
    { preHandler: guard },
    async (request, reply) => confirm(request.query, reply),
  );
}

const TIER_NAME = { lille: "Lille", mellem: "Mellem", stor: "Stor" } as const;

/** P2's short words for "if nobody is home". */
function notHomeShort(order: {
  notHome: "door" | "neighbour" | "call_buyer" | null;
  buyerPhone: string;
}): string {
  if (order.notHome === "door") return "ved døren";
  if (order.notHome === "neighbour") return "hos nabo";
  if (order.notHome === "call_buyer")
    return `ring til køber ${order.buyerPhone}`;
  return "";
}

/** The day's orders as P2's morning sheet. */
export async function morningSheet(
  db: Db,
  date: string,
  at: Date = new Date(),
): Promise<Buffer> {
  const day = await ordersOn(db, date, date);
  const bouquets = (d: (typeof day)[number]) =>
    d.lines
      .map(
        (l) =>
          `${l.quantity > 1 ? `${l.quantity} × ` : ""}${l.name} · ${TIER_NAME[l.tier]}`,
      )
      .join(", ");
  const deliveries = day
    .filter((d) => d.kind !== "pickup")
    .sort(
      (a, b) =>
        (a.order.recipientPostcode ?? "").localeCompare(
          b.order.recipientPostcode ?? "",
        ) || a.order.number - b.order.number,
    );
  const pickups = day
    .filter((d) => d.kind === "pickup")
    .sort(
      (a, b) =>
        (a.order.pickupSlotHour ?? 0) - (b.order.pickupSlotHour ?? 0) ||
        a.order.number - b.order.number,
    );
  const printed = new Intl.DateTimeFormat("da-DK", {
    timeZone: "Europe/Copenhagen",
    hour: "numeric",
    minute: "2-digit",
  })
    .format(at)
    .replace(".", ":");
  const longDay = danishLongDate(date);
  return morningImage({
    day: longDay.charAt(0).toUpperCase() + longDay.slice(1),
    summary: `${day.length} ${day.length === 1 ? "ordre" : "ordrer"}: ${deliveries.length} levering, ${pickups.length} afhentning · Printet kl. ${printed}`,
    deliveries: deliveries.map((d) => {
      const latest = d.order.latestTime
        ? ` — SENEST KL. ${d.order.latestTime.slice(0, 5)}`
        : "";
      const notHome = notHomeShort(d.order);
      return {
        first: `#${d.order.number}  ${bouquets(d)}${latest}`,
        second:
          `${d.order.recipientName ?? ""}, ${d.order.recipientAddress ?? ""}, ${d.order.recipientPostcode ?? ""} ${d.town ?? ""}`.trim() +
          (notHome ? ` · Ikke hjemme: ${notHome}` : ""),
      };
    }),
    pickups: pickups.map(
      (d) =>
        `kl. ${d.order.pickupSlotHour}–${d.order.pickupSlotHour! + 1}   #${d.order.number}  ${bouquets(d)} — ${d.order.buyerName}, ${d.order.buyerPhone}`,
    ),
  });
}
