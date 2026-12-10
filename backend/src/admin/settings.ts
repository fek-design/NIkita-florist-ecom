// "Levering og kapacitet" (B6; spec back-office, design decision 6, DD-43):
// the delivery fee, the card price, the same-day cut-off, the weekdays, the
// opening hours, the three limits (ordinary deliveries, funeral deliveries,
// pickups per hour), the postcodes and the closed days. One form, one save
// (Polaris settings page), so the whole set is sent and stored together.
import type { FastifyInstance } from "fastify";
import { and, asc, count, gte, inArray, ne, notInArray } from "drizzle-orm";
import {
  closedDates,
  deliveryPostcodes,
  orders,
  shopSettings,
  type Weekday,
} from "../db/schema.js";
import { danishDate, hoursAndMinutes } from "../lib/danish-time.js";
import { counting } from "../orders/capacity.js";
import { requireOwner, type AuthOptions } from "./auth.js";

const WEEKDAYS: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const TIME = "^([01][0-9]|2[0-3]):[0-5][0-9]$";
const DATE = "^[0-9]{4}-[0-9]{2}-[0-9]{2}$";

export type Settings = {
  deliveryFeeOere: number;
  cardPriceOere: number;
  /** "Kunden må skrive eget beløb" (change custom-amount). */
  customAmountEnabled: boolean;
  sameDayCutoff: string;
  nextDayCutoff: string | null;
  deliveryWeekdays: number[];
  openingHours: Partial<Record<Weekday, [string, string]>>;
  deliveriesPerDay: number;
  funeralsPerDay: number;
  pickupsPerSlot: number;
  postcodes: { postcode: string; town: string }[];
  closedDates: { date: string; reason: string }[];
};

const limit = { type: "integer", minimum: 1, maximum: 500 } as const;
const hours = {
  type: "array",
  minItems: 2,
  maxItems: 2,
  items: { type: "string", pattern: TIME },
} as const;

const settingsSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "deliveryFeeOere",
    "cardPriceOere",
    "customAmountEnabled",
    "sameDayCutoff",
    "nextDayCutoff",
    "deliveryWeekdays",
    "openingHours",
    "deliveriesPerDay",
    "funeralsPerDay",
    "pickupsPerSlot",
    "postcodes",
    "closedDates",
  ],
  properties: {
    deliveryFeeOere: { type: "integer", minimum: 0, maximum: 1_000_000 },
    cardPriceOere: { type: "integer", minimum: 0, maximum: 100_000 },
    customAmountEnabled: { type: "boolean" },
    sameDayCutoff: { type: "string", pattern: TIME },
    nextDayCutoff: {
      anyOf: [{ type: "null" }, { type: "string", pattern: TIME }],
    },
    deliveryWeekdays: {
      type: "array",
      minItems: 1,
      maxItems: 7,
      uniqueItems: true,
      items: { type: "integer", minimum: 1, maximum: 7 },
    },
    openingHours: {
      type: "object",
      additionalProperties: false,
      properties: Object.fromEntries(WEEKDAYS.map((d) => [d, hours])),
    },
    deliveriesPerDay: limit,
    funeralsPerDay: limit,
    // smallint in the database.
    pickupsPerSlot: { type: "integer", minimum: 1, maximum: 100 },
    postcodes: {
      type: "array",
      // Without a postcode nothing can be delivered; pickup stays.
      minItems: 1,
      maxItems: 200,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["postcode", "town"],
        properties: {
          postcode: { type: "string", pattern: "^[0-9]{4}$" },
          town: { type: "string", minLength: 1, maxLength: 60 },
        },
      },
    },
    closedDates: {
      type: "array",
      maxItems: 400,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["date", "reason"],
        properties: {
          date: { type: "string", pattern: DATE },
          reason: { type: "string", maxLength: 100 },
        },
      },
    },
  },
} as const;

/** What only the schema cannot say; null when the settings are sound. */
function problem(s: Settings, today: string): string | null {
  for (const [day, span] of Object.entries(s.openingHours)) {
    if (span && span[0] >= span[1]) return `${day}: opens after it closes`;
  }
  const codes = s.postcodes.map((p) => p.postcode);
  if (new Set(codes).size !== codes.length) return "a postcode twice";
  const dates = s.closedDates.map((d) => d.date);
  if (new Set(dates).size !== dates.length) return "a closed date twice";
  for (const d of dates) {
    if (Number.isNaN(Date.parse(`${d}T12:00:00Z`))) return `${d}: no date`;
    if (d < today) return `${d}: in the past`;
  }
  return null;
}

export function registerSettingsRoutes(
  app: FastifyInstance,
  options: AuthOptions,
) {
  const now = options.now ?? (() => new Date());
  const db = () => options.getDatabase();
  const guard = requireOwner(options);

  async function read(today: string): Promise<Settings | null> {
    const [s] = await db().select().from(shopSettings);
    if (!s) return null;
    const postcodes = await db()
      .select({
        postcode: deliveryPostcodes.postcode,
        town: deliveryPostcodes.town,
      })
      .from(deliveryPostcodes)
      .orderBy(asc(deliveryPostcodes.postcode));
    const closed = await db()
      .select({ date: closedDates.date, reason: closedDates.reason })
      .from(closedDates)
      .where(gte(closedDates.date, today))
      .orderBy(asc(closedDates.date));
    return {
      deliveryFeeOere: s.deliveryFeeOere,
      cardPriceOere: s.cardPriceOere,
      customAmountEnabled: s.customAmountEnabled,
      sameDayCutoff: hoursAndMinutes(s.sameDayCutoff),
      nextDayCutoff: s.nextDayCutoff ? hoursAndMinutes(s.nextDayCutoff) : null,
      deliveryWeekdays: [...s.deliveryWeekdays].sort((a, b) => a - b),
      openingHours: s.openingHours,
      deliveriesPerDay: s.dailyCapacity,
      funeralsPerDay: s.funeralCapacity,
      pickupsPerSlot: s.pickupsPerSlot,
      postcodes,
      closedDates: closed,
    };
  }

  app.get("/vaerksted/settings", { onRequest: guard }, async (_r, reply) => {
    const settings = await read(danishDate(now()));
    if (!settings) return reply.code(503).send({ error: "settings missing" });
    return reply.header("Cache-Control", "no-store").send(settings);
  });

  app.put<{ Body: Settings }>(
    "/vaerksted/settings",
    { onRequest: guard, schema: { body: settingsSchema } },
    async (request, reply) => {
      const at = now();
      const today = danishDate(at);
      const body = request.body;
      const wrong = problem(body, today);
      if (wrong) return reply.code(400).send({ error: wrong });

      const updated = await db().transaction(async (tx) => {
        const [row] = await tx
          .update(shopSettings)
          .set({
            deliveryFeeOere: body.deliveryFeeOere,
            cardPriceOere: body.cardPriceOere,
            customAmountEnabled: body.customAmountEnabled,
            sameDayCutoff: body.sameDayCutoff,
            nextDayCutoff: body.nextDayCutoff,
            deliveryWeekdays: body.deliveryWeekdays,
            openingHours: body.openingHours,
            dailyCapacity: body.deliveriesPerDay,
            funeralCapacity: body.funeralsPerDay,
            pickupsPerSlot: body.pickupsPerSlot,
            isPlaceholder: false,
            updatedAt: at,
          })
          .returning({ id: shopSettings.id });
        if (!row) return false;

        const codes = body.postcodes.map((p) => p.postcode);
        await tx
          .delete(deliveryPostcodes)
          .where(notInArray(deliveryPostcodes.postcode, codes));
        for (const p of body.postcodes) {
          await tx
            .insert(deliveryPostcodes)
            .values({ ...p, town: p.town.trim(), isPlaceholder: false })
            .onConflictDoUpdate({
              target: deliveryPostcodes.postcode,
              set: { town: p.town.trim(), isPlaceholder: false },
            });
        }

        // Past closed days are history: only today and later are replaced.
        const dates = body.closedDates.map((d) => d.date);
        await tx
          .delete(closedDates)
          .where(
            and(
              gte(closedDates.date, today),
              dates.length ? notInArray(closedDates.date, dates) : undefined,
            ),
          );
        for (const d of body.closedDates) {
          await tx
            .insert(closedDates)
            .values({ date: d.date, reason: d.reason.trim() })
            .onConflictDoUpdate({
              target: closedDates.date,
              set: { reason: d.reason.trim() },
            });
        }
        return true;
      });
      if (!updated) return reply.code(503).send({ error: "settings missing" });

      // Closing a day does not cancel its orders: she is told which days
      // already have some, so she can call the customers.
      const dates = body.closedDates.map((d) => d.date);
      const ordersOnClosedDays = dates.length
        ? await db()
            .select({ date: orders.fulfilmentDate, count: count() })
            .from(orders)
            .where(
              and(
                inArray(orders.fulfilmentDate, dates),
                counting(at),
                ne(orders.source, "shop"),
              ),
            )
            .groupBy(orders.fulfilmentDate)
            .orderBy(asc(orders.fulfilmentDate))
        : [];
      return reply.send({
        ...(await read(today)),
        ordersOnClosedDays,
      });
    },
  );
}
