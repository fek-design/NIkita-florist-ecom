// "I dag" and the order detail (spec back-office: "Orders sorted by
// delivery date", "Order handling from one screen"; DD-17: no status
// buttons, the slip on the pinboard is the status). Paid web orders and
// phone orders (paid at pickup) are listed; counter sales are not, they are
// done when sold.
import type { FastifyInstance, FastifyReply } from "fastify";
import { and, asc, eq, gte, inArray, lte } from "drizzle-orm";
import type { Db } from "../catalog/queries.js";
import {
  deliveryPostcodes,
  occasions,
  orderLines,
  orders,
  shopSettings,
} from "../db/schema.js";
import { danishDate } from "../lib/danish-time.js";
import { slipPages } from "../email/order-emails.js";
import { requireOwner, type AuthOptions } from "./auth.js";
import { printerConnected, queueSlips } from "../print/cloudprnt.js";

/** States of orders she makes: paid online, or to pay at pickup. */
export const MADE = ["paid", "unpaid"] as const;
const DAYS_AHEAD = 14;

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Orders she makes on the given dates, with their bouquets. */
export async function ordersOn(db: Db, from: string, to: string) {
  const rows = await db
    .select()
    .from(orders)
    .where(
      and(
        gte(orders.fulfilmentDate, from),
        lte(orders.fulfilmentDate, to),
        inArray(orders.paymentState, [...MADE]),
        inArray(orders.source, ["web", "phone"]),
      ),
    )
    .orderBy(asc(orders.fulfilmentDate), asc(orders.number));
  const ids = rows.map((o) => o.id);
  const lines =
    ids.length === 0
      ? []
      : await db
          .select({
            orderId: orderLines.orderId,
            name: orderLines.occasionName,
            tier: orderLines.tier,
            unitPriceOere: orderLines.unitPriceOere,
            quantity: orderLines.quantity,
            cardMessage: orderLines.cardMessage,
            wish: orderLines.wish,
            isFuneral: occasions.isFuneral,
          })
          .from(orderLines)
          .innerJoin(occasions, eq(occasions.id, orderLines.occasionId))
          .where(inArray(orderLines.orderId, ids))
          .orderBy(asc(orderLines.lineNo));
  const towns = new Map(
    (await db.select().from(deliveryPostcodes)).map((p) => [
      p.postcode,
      p.town,
    ]),
  );
  return rows.map((o) => {
    const own = lines.filter((l) => l.orderId === o.id);
    return {
      order: o,
      lines: own,
      town: o.recipientPostcode
        ? (towns.get(o.recipientPostcode) ?? null)
        : null,
      // DD-43: an order with any funeral bouquet counts as a funeral delivery.
      kind:
        o.fulfilment === "pickup"
          ? ("pickup" as const)
          : own.some((l) => l.isFuneral)
            ? ("funeral" as const)
            : ("delivery" as const),
    };
  });
}

export function registerAdminOrderRoutes(
  app: FastifyInstance,
  options: AuthOptions & { printerSecret?: string },
) {
  const now = options.now ?? (() => new Date());
  const db = () => options.getDatabase();
  const guard = requireOwner(options);

  app.get("/vaerksted/days", { onRequest: guard }, async (_request, reply) => {
    const today = danishDate(now());
    const last = addDays(today, DAYS_AHEAD);
    const [settings] = await db()
      .select({
        delivery: shopSettings.dailyCapacity,
        funeral: shopSettings.funeralCapacity,
      })
      .from(shopSettings);
    const found = await ordersOn(db(), today, last);
    const dates = new Set([today, addDays(today, 1)]);
    for (const f of found) dates.add(f.order.fulfilmentDate);
    const days = [...dates].sort().map((date) => {
      const onDay = found
        .filter((f) => f.order.fulfilmentDate === date)
        // Pickups by slot first (she has them ready by the hour), then
        // deliveries in order number.
        .sort(
          (a, b) =>
            (a.order.pickupSlotHour ?? 99) - (b.order.pickupSlotHour ?? 99) ||
            a.order.number - b.order.number,
        );
      return {
        date,
        counts: {
          delivery: onDay.filter((f) => f.kind === "delivery").length,
          funeral: onDay.filter((f) => f.kind === "funeral").length,
          pickup: onDay.filter((f) => f.kind === "pickup").length,
        },
        limits: {
          delivery: settings?.delivery ?? 0,
          funeral: settings?.funeral ?? 0,
        },
        orders: onDay.map((f) => ({
          id: f.order.id,
          number: f.order.number,
          source: f.order.source,
          kind: f.kind,
          pickupSlotHour: f.order.pickupSlotHour,
          // The person she deals with: who receives it, or who picks it up.
          name:
            f.order.fulfilment === "pickup"
              ? f.order.buyerName
              : (f.order.recipientName ?? f.order.buyerName),
          latestTime: f.order.latestTime?.slice(0, 5) ?? null,
          postcode: f.order.recipientPostcode,
          town: f.town,
          paid: f.order.paymentState === "paid",
          bouquets: f.lines.map((l) => ({
            name: l.name,
            tier: l.tier,
            unitPriceOere: l.unitPriceOere,
            quantity: l.quantity,
          })),
        })),
      };
    });
    return reply.header("Cache-Control", "no-store").send({ today, days });
  });

  app.get<{ Params: { id: string } }>(
    "/vaerksted/orders/:id",
    {
      onRequest: guard,
      schema: {
        params: {
          type: "object",
          required: ["id"],
          properties: { id: { type: "string", pattern: "^[0-9]{1,9}$" } },
        },
      },
    },
    async (request, reply) => {
      const [order] = await db()
        .select()
        .from(orders)
        .where(eq(orders.id, Number(request.params.id)));
      if (!order) return reply.code(404).send({ error: "not found" });
      const [found] = (
        await ordersOn(db(), order.fulfilmentDate, order.fulfilmentDate)
      ).filter((f) => f.order.id === order.id);
      const lines = found?.lines ?? [];
      return reply.header("Cache-Control", "no-store").send({
        id: order.id,
        number: order.number,
        source: order.source,
        kind:
          found?.kind ??
          (order.fulfilment === "pickup" ? "pickup" : "delivery"),
        fulfilment: order.fulfilment,
        date: order.fulfilmentDate,
        pickupSlotHour: order.pickupSlotHour,
        latestTime: order.latestTime?.slice(0, 5) ?? null,
        notHome: order.notHome,
        recipient:
          order.fulfilment === "delivery"
            ? {
                name: order.recipientName,
                address: order.recipientAddress,
                postcode: order.recipientPostcode,
                town: found?.town ?? null,
                phone: order.recipientPhone,
              }
            : null,
        buyer: {
          name: order.buyerName,
          phone: order.buyerPhone,
          email: order.buyerEmail,
        },
        payment: {
          state: order.paymentState,
          channel: order.paymentChannel,
          totalOere: order.totalOere,
        },
        comment: order.comment,
        bouquets: lines.map((l) => ({
          name: l.name,
          tier: l.tier,
          unitPriceOere: l.unitPriceOere,
          quantity: l.quantity,
          cardMessage: l.cardMessage,
          wish: l.wish,
        })),
      });
    },
  );

  // The slip as a page for the device's print dialog (the fallback, DD-42).
  app.get<{ Params: { id: string } }>(
    "/vaerksted/orders/:id/slip",
    {
      onRequest: guard,
      schema: {
        params: {
          type: "object",
          required: ["id"],
          properties: { id: { type: "string", pattern: "^[0-9]{1,9}$" } },
        },
      },
    },
    async (request, reply) => {
      const [page] = await slipPages(db(), [Number(request.params.id)]);
      if (!page) return reply.code(404).send({ error: "not found" });
      return reply
        .header("Cache-Control", "no-store")
        .type("text/html")
        .send(page);
    },
  );

  // "Print dagens sedler": every slip for a day, one per page.
  app.get<{ Params: { date: string } }>(
    "/vaerksted/days/:date/slips",
    {
      onRequest: guard,
      schema: {
        params: {
          type: "object",
          required: ["date"],
          properties: {
            date: { type: "string", pattern: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$" },
          },
        },
      },
    },
    async (request, reply) => {
      const found = await ordersOn(
        db(),
        request.params.date,
        request.params.date,
      );
      const pages = await slipPages(
        db(),
        found.map((f) => f.order.id),
      );
      const body = pages
        .map((p) => p.replace(/^[\s\S]*?<body[^>]*>|<\/body>[\s\S]*$/g, ""))
        .join('<div style="break-after:page"></div>');
      return reply
        .header("Cache-Control", "no-store")
        .type("text/html")
        .send(
          `<!doctype html><html lang="da"><head><meta charset="utf-8"><title>Dagens sedler ${request.params.date}</title><style>@page{size:80mm auto;margin:0}body{margin:0}</style></head><body>${body || "<p>Ingen sedler for denne dag.</p>"}</body></html>`,
        );
    },
  );

  // "Print sedlen igen" / "Print sedler" on the printer as copies ("KOPI");
  // 409 when no printer is connected, and the screen opens the device's
  // print dialog instead (spec order-printing, the fallback).
  async function printCopies(ids: number[], reply: FastifyReply) {
    const at = now();
    if (!options.printerSecret || !(await printerConnected(db(), at))) {
      return reply.code(409).send({ error: "no printer" });
    }
    const queued = await queueSlips(db(), ids, "copy", at);
    return reply.send({ queued });
  }

  app.post<{ Params: { id: string } }>(
    "/vaerksted/orders/:id/print",
    {
      onRequest: guard,
      schema: {
        params: {
          type: "object",
          required: ["id"],
          properties: { id: { type: "string", pattern: "^[0-9]{1,9}$" } },
        },
      },
    },
    async (request, reply) => {
      const id = Number(request.params.id);
      const [order] = await db()
        .select({ id: orders.id })
        .from(orders)
        .where(eq(orders.id, id));
      if (!order) return reply.code(404).send({ error: "not found" });
      return printCopies([id], reply);
    },
  );

  app.post<{ Params: { date: string } }>(
    "/vaerksted/days/:date/print",
    {
      onRequest: guard,
      schema: {
        params: {
          type: "object",
          required: ["date"],
          properties: {
            date: { type: "string", pattern: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$" },
          },
        },
      },
    },
    async (request, reply) => {
      const found = await ordersOn(
        db(),
        request.params.date,
        request.params.date,
      );
      return printCopies(
        found.map((f) => f.order.id),
        reply,
      );
    },
  );
}
