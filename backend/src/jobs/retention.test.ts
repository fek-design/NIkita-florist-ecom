import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { eq, inArray, sql } from "drizzle-orm";
import { connectTestDatabase } from "../test/test-database.js";
import { resetCatalog } from "../test/reset.js";
import { seed } from "../db/seed.js";
import { emailOutbox, occasions, orders, sessions } from "../db/schema.js";
import { placeOrder } from "../orders/capacity.js";
import { applyRetention, bookkeepingCutoff } from "./retention.js";

const { client, db } = connectTestDatabase();
afterAll(() => client.end());

const NOW = new Date("2032-03-01T05:30:00Z");

async function order(
  state: "paid" | "expired" | "refunded",
  createdAt: string,
) {
  const [occ] = await db
    .select()
    .from(occasions)
    .where(eq(occasions.slug, "fodselsdag"));
  const placed = await placeOrder(
    db,
    {
      token: `tok-${Math.random()}`,
      source: "web",
      paymentChannel: "stripe",
      paymentState: "paid",
      buyerName: "Mette Jensen",
      buyerEmail: "mette@eksempel.dk",
      buyerPhone: "12345678",
      fulfilment: "pickup",
      fulfilmentDate: "2032-03-02",
      pickupSlotHour: 14,
      deliveryFeeOere: 0,
      totalOere: 40000,
      stripeSessionId: `cs_${Math.random()}`,
    },
    [
      {
        lineNo: 1,
        occasionId: occ!.id,
        occasionName: occ!.name,
        tier: "mellem",
        quantity: 1,
        unitPriceOere: 40000,
        cardMessage: "Tillykke",
        cardPriceOere: 0,
        wish: "",
      },
    ],
    NOW,
  );
  if (!placed.ok) throw new Error(placed.reason);
  const id = placed.order.id;
  await db
    .update(orders)
    .set({ paymentState: state, createdAt: new Date(createdAt) })
    .where(eq(orders.id, id));
  await db.insert(emailOutbox).values({
    orderId: id,
    kind: "confirmation",
    toAddress: "mette@eksempel.dk",
    subject: "Tak",
    html: "<p>Tak</p>",
    text: "Tak",
  } as typeof emailOutbox.$inferInsert);
  return id;
}

const left = async (ids: number[]) =>
  (
    await db
      .select({ id: orders.id })
      .from(orders)
      .where(inArray(orders.id, ids))
  ).map((r) => r.id);

beforeEach(async () => {
  await resetCatalog(db);
  await db.execute(sql`truncate sessions`);
  await seed(db);
});

describe("retention", () => {
  it("keeps orders for five years after the end of their year", () => {
    // In 2032, orders from 2026 and before may go; 2027 stays.
    expect(bookkeepingCutoff(NOW).toISOString()).toBe(
      "2027-01-01T00:00:00.000Z",
    );
  });

  it("deletes what has outlived its reason, and nothing else", async () => {
    const paid2026 = await order("paid", "2026-12-24T10:00:00Z");
    const refunded2026 = await order("refunded", "2026-06-01T10:00:00Z");
    const paid2027 = await order("paid", "2027-01-02T10:00:00Z");
    const abandonedOld = await order("expired", "2032-01-15T10:00:00Z");
    const abandonedNew = await order("expired", "2032-02-20T10:00:00Z");
    const paidRecent = await order("paid", "2032-02-01T10:00:00Z");
    await db.insert(sessions).values([
      { tokenHash: "gone", expiresAt: new Date("2032-02-01T00:00:00Z") },
      { tokenHash: "live", expiresAt: new Date("2032-03-20T00:00:00Z") },
    ]);

    const result = await applyRetention(db, NOW);

    expect(result).toEqual({ unpaidCheckouts: 1, pastBookkeeping: 2 });
    expect(
      await left([
        paid2026,
        refunded2026,
        paid2027,
        abandonedOld,
        abandonedNew,
        paidRecent,
      ]),
    ).toEqual(expect.arrayContaining([paid2027, abandonedNew, paidRecent]));
    expect(await left([paid2026, refunded2026, abandonedOld])).toEqual([]);
    // Lines and emails go with their order.
    const mails = await db
      .select({ orderId: emailOutbox.orderId })
      .from(emailOutbox)
      .where(inArray(emailOutbox.orderId, [paid2026, abandonedOld]));
    expect(mails).toEqual([]);
    const live = await db.select({ t: sessions.tokenHash }).from(sessions);
    expect(live.map((s) => s.t)).toEqual(["live"]);

    expect(await applyRetention(db, NOW)).toEqual({
      unpaidCheckouts: 0,
      pastBookkeeping: 0,
    });
  });
});
