// "I dag" and the order detail over HTTP (spec back-office, DD-17, DD-43).
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { buildApp } from "../build-app.js";
import { connectTestDatabase } from "../test/test-database.js";
import { resetCatalog } from "../test/reset.js";
import { ownerCookie } from "../test/owner-session.js";
import { seed } from "../db/seed.js";
import { occasions } from "../db/schema.js";
import { placeOrder } from "../orders/capacity.js";

const { client, db } = connectTestDatabase();
afterAll(() => client.end());

// 08:00 in Denmark, Tuesday 1 Dec 2026.
const NOW = new Date("2026-12-01T07:00:00Z");
const app = buildApp({
  getDatabase: () => db,
  now: () => NOW,
  pingDatabase: async () => 1,
  mailer: null,
  frontendUrl: "https://shop.test",
  getStripeIps: async () => null,
  paymentProvider: null,
});

let cookie = "";
let n = 0;

async function order(
  slug: string,
  over: Partial<Parameters<typeof placeOrder>[1]>,
  line: { cardMessage?: string; wish?: string } = {},
) {
  const [occ] = await db
    .select()
    .from(occasions)
    .where(eq(occasions.slug, slug));
  const placed = await placeOrder(
    db,
    {
      token: `tok-${++n}-${Math.random()}`,
      source: "web",
      paymentChannel: "stripe",
      paymentState: "paid",
      buyerName: "Mette Jensen",
      buyerEmail: "mette@eksempel.dk",
      buyerPhone: "12345678",
      fulfilment: "delivery",
      fulfilmentDate: "2026-12-01",
      recipientName: "Familien Hansen",
      recipientAddress: "Skovvej 12",
      recipientPostcode: "4300",
      notHome: "door",
      deliveryFeeOere: 8000,
      totalOere: 48000,
      stripeSessionId: `cs_${n}`,
      ...over,
    },
    [
      {
        lineNo: 1,
        occasionId: occ!.id,
        occasionName: occ!.name,
        tier: "mellem",
        quantity: 1,
        unitPriceOere: 40000,
        cardMessage: line.cardMessage ?? "",
        cardPriceOere: line.cardMessage ? 2000 : 0,
        wish: line.wish ?? "",
      },
    ],
    NOW,
  );
  if (!placed.ok) throw new Error(placed.reason);
  return placed.order;
}

const pickup = {
  source: "phone" as const,
  paymentChannel: "at_pickup" as const,
  paymentState: "unpaid" as const,
  buyerEmail: null,
  fulfilment: "pickup" as const,
  pickupSlotHour: 14,
  recipientName: null,
  recipientAddress: null,
  recipientPostcode: null,
  notHome: null,
  deliveryFeeOere: 0,
  totalOere: 40000,
  stripeSessionId: null,
};

beforeEach(async () => {
  await resetCatalog(db);
  await db.execute(sql`truncate sessions`);
  await seed(db);
  cookie = await ownerCookie(db, NOW);
});

const get = (url: string) =>
  app.inject({ method: "GET", url, headers: { cookie } });

describe("I dag", () => {
  it("lists today and tomorrow with counts by kind, pickups by hour first", async () => {
    await order("fodselsdag", {});
    await order("bisaettelse", {}, { cardMessage: "Kh." });
    await order("tak", { ...pickup, pickupSlotHour: 15 });
    await order("tak", { ...pickup, pickupSlotHour: 10 });
    // Not hers to make: an unpaid web order, an expired one, a counter sale.
    await order("tak", {
      paymentState: "pending",
      holdExpiresAt: new Date(NOW.getTime() + 600_000),
    });
    await order("tak", { paymentState: "expired" });
    await order("tak", {
      ...pickup,
      source: "shop",
      paymentChannel: "in_shop",
      paymentState: "paid",
    });

    const body = (await get("/vaerksted/days")).json();
    expect(body.today).toBe("2026-12-01");
    const [today, tomorrow] = body.days;
    expect(today.counts).toEqual({ delivery: 1, funeral: 1, pickup: 2 });
    expect(today.limits).toEqual({ delivery: 15, funeral: 10 }); // the seed's placeholder limit
    expect(
      today.orders.map((o: { kind: string; pickupSlotHour: number | null }) => [
        o.kind,
        o.pickupSlotHour,
      ]),
    ).toEqual([
      ["pickup", 10],
      ["pickup", 15],
      ["delivery", null],
      ["funeral", null],
    ]);
    expect(today.orders[0]).toMatchObject({ name: "Mette Jensen" }); // pickup: the buyer
    expect(today.orders[2]).toMatchObject({ name: "Familien Hansen" }); // delivery: the recipient
    expect(tomorrow).toMatchObject({ date: "2026-12-02", orders: [] });
  });

  it("answers 401 without a session", async () => {
    const res = await app.inject({ method: "GET", url: "/vaerksted/days" });
    expect(res.statusCode).toBe(401);
  });
});

describe("the order", () => {
  it("shows everything for the bench: card, wish, recipient, buyer, payment", async () => {
    const o = await order(
      "bisaettelse",
      { latestTime: "11:00" },
      {
        cardMessage: "Kh. familien",
        wish: "Kun hvide",
      },
    );
    const res = (await get(`/vaerksted/orders/${o.id}`)).json();
    expect(res).toMatchObject({
      number: o.number,
      kind: "funeral",
      latestTime: "11:00",
      recipient: { name: "Familien Hansen", postcode: "4300", town: "Holbæk" },
      buyer: { name: "Mette Jensen", phone: "12345678" },
      payment: { state: "paid", totalOere: 48000 },
      bouquets: [
        { name: "Bisættelse", cardMessage: "Kh. familien", wish: "Kun hvide" },
      ],
    });
  });

  it("gives the slip as a page to print", async () => {
    const o = await order("bisaettelse", {}, { cardMessage: "Kh. familien" });
    const res = await get(`/vaerksted/orders/${o.id}/slip`);
    expect(res.headers["content-type"]).toContain("text/html");
    expect(res.body).toContain("✂ KLIP UD");
    const day = await get("/vaerksted/days/2026-12-01/slips");
    expect(day.body).toContain(`#${o.number}`);
  });

  it("answers 404 for an unknown order", async () => {
    expect((await get("/vaerksted/orders/999999")).statusCode).toBe(404);
  });
});
