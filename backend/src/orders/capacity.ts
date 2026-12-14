// Capacity: how many orders a day (and, for pickup, an hour slot) can take.
// Limits by kind (spec orders "Daily limits by kind of delivery", DD-43):
// ordinary deliveries and funeral deliveries each have a daily limit; an
// order with any funeral bouquet is a funeral delivery; pickups count only
// against their hour slot.
// A pending order holds its place until its payment window closes (spec
// orders: "Capacity is held while paying"). Checking and inserting happen in
// one transaction under a lock per day, so two customers cannot both take
// the last place.
import { and, count, eq, gt, gte, inArray, ne, or, sql } from "drizzle-orm";
import type { Db } from "../catalog/queries.js";
import { occasions, orderLines, orders, shopSettings } from "../db/schema.js";
import { danishDate } from "../lib/danish-time.js";
import type { PricedLine } from "./pricing.js";

/**
 * How long a pending order holds its place: the payment window (31 minutes,
 * see payments/provider.ts) plus a margin, so the place is never released
 * while the customer can still pay.
 */
export const HOLD_MINUTES = 33;

type NewOrder = typeof orders.$inferInsert;

export type PlaceResult =
  | { ok: true; order: typeof orders.$inferSelect }
  | { ok: false; reason: "day_full" | "slot_full" | "no_settings" };

/**
 * Orders that count against capacity at `now`: paid, to be paid at pickup
 * (phone orders, DD-21), or pending and held. Counter sales never count:
 * they are sold from what is in the shop, not made ahead.
 */
export function counting(now: Date) {
  return and(
    ne(orders.source, "shop"),
    or(
      eq(orders.paymentState, "paid"),
      eq(orders.paymentState, "unpaid"),
      and(eq(orders.paymentState, "pending"), gt(orders.holdExpiresAt, now)),
    ),
  );
}

/** True for an order with at least one funeral bouquet (DD-43). */
const isFuneralOrder = sql<boolean>`exists (
  select 1 from ${orderLines}
  join ${occasions} on ${occasions.id} = ${orderLines.occasionId}
  where ${orderLines.orderId} = ${orders.id} and ${occasions.isFuneral}
)`;

/**
 * Inserts an order and its lines if the day (and the pickup slot) still
 * has room. Web orders arrive pending with a hold; shop and phone orders
 * (DD-21) arrive paid or to be paid at pickup and count from the start.
 */
export async function placeOrder(
  db: Db,
  order: NewOrder,
  lines: PricedLine[],
  now: Date = new Date(),
): Promise<PlaceResult> {
  return db.transaction(async (tx) => {
    // One lock per day: concurrent orders for the same day queue here.
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext(${"orders:" + order.fulfilmentDate}))`,
    );

    // A counter sale is already in her hand: no limit applies.
    const counter = order.source === "shop";

    const [settings] = await tx
      .select({
        delivery: shopSettings.dailyCapacity,
        funeral: shopSettings.funeralCapacity,
        perSlot: shopSettings.pickupsPerSlot,
      })
      .from(shopSettings);
    if (!settings) return { ok: false, reason: "no_settings" } as const;

    // Deliveries: the new order's kind decides which limit it meets.
    if (!counter && order.fulfilment === "delivery") {
      const ids = [...new Set(lines.map((l) => l.occasionId))];
      const funeralLines = ids.length
        ? await tx
            .select({ id: occasions.id })
            .from(occasions)
            .where(
              and(inArray(occasions.id, ids), eq(occasions.isFuneral, true)),
            )
        : [];
      const funeral = funeralLines.length > 0;
      const [day] = await tx
        .select({ n: count() })
        .from(orders)
        .where(
          and(
            eq(orders.fulfilmentDate, order.fulfilmentDate),
            eq(orders.fulfilment, "delivery"),
            counting(now),
            funeral ? isFuneralOrder : sql`not ${isFuneralOrder}`,
          ),
        );
      const limit = funeral ? settings.funeral : settings.delivery;
      if ((day?.n ?? 0) >= limit) {
        return { ok: false, reason: "day_full" } as const;
      }
    }

    if (
      !counter &&
      order.fulfilment === "pickup" &&
      order.pickupSlotHour != null
    ) {
      const [slot] = await tx
        .select({ n: count() })
        .from(orders)
        .where(
          and(
            eq(orders.fulfilmentDate, order.fulfilmentDate),
            eq(orders.pickupSlotHour, order.pickupSlotHour),
            counting(now),
          ),
        );
      if ((slot?.n ?? 0) >= settings.perSlot) {
        return { ok: false, reason: "slot_full" } as const;
      }
    }

    const holdExpiresAt =
      (order.paymentState ?? "pending") === "pending"
        ? new Date(now.getTime() + HOLD_MINUTES * 60 * 1000)
        : null;
    const [created] = await tx
      .insert(orders)
      .values({ ...order, holdExpiresAt })
      .returning();
    await tx.insert(orderLines).values(
      lines.map((line) => ({
        orderId: created!.id,
        lineNo: line.lineNo,
        occasionId: line.occasionId,
        occasionName: line.occasionName,
        tier: line.tier,
        quantity: line.quantity,
        unitPriceOere: line.unitPriceOere,
        cardMessage: line.cardMessage,
        cardPriceOere: line.cardPriceOere,
        wish: line.wish,
      })),
    );
    return { ok: true, order: created! } as const;
  });
}

/**
 * Delivery days that are already full for an order with these bouquets, so
 * the calendar can strike them out before the customer gets to "Betal"
 * (agent walkthroughs 10 Dec, A2). Same counting as placeOrder: the order is
 * a funeral delivery if any of its bouquets is a funeral bouquet. Only the
 * full days are published, never how many places are left.
 */
export async function fullDeliveryDays(
  db: Db,
  slugs: string[],
  now: Date = new Date(),
): Promise<string[] | null> {
  const [settings] = await db
    .select({
      delivery: shopSettings.dailyCapacity,
      funeral: shopSettings.funeralCapacity,
    })
    .from(shopSettings);
  if (!settings) return null;
  const funeral =
    slugs.length > 0 &&
    (
      await db
        .select({ id: occasions.id })
        .from(occasions)
        .where(
          and(inArray(occasions.slug, slugs), eq(occasions.isFuneral, true)),
        )
    ).length > 0;
  const limit = funeral ? settings.funeral : settings.delivery;
  const rows = await db
    .select({ date: orders.fulfilmentDate, n: count() })
    .from(orders)
    .where(
      and(
        eq(orders.fulfilment, "delivery"),
        gte(orders.fulfilmentDate, danishDate(now)),
        counting(now),
        funeral ? isFuneralOrder : sql`not ${isFuneralOrder}`,
      ),
    )
    .groupBy(orders.fulfilmentDate);
  return rows
    .filter((r) => r.n >= limit)
    .map((r) => r.date)
    .sort();
}
