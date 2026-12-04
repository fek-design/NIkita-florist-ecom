// "Levering og kapacitet" over HTTP (spec back-office, task 8.2): saving
// reaches the storefront's dates, postcodes and limits, and a closed day
// with orders on it is reported, not silently emptied.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { buildApp } from "../build-app.js";
import { connectTestDatabase } from "../test/test-database.js";
import { resetCatalog } from "../test/reset.js";
import { ownerCookie } from "../test/owner-session.js";
import { seed } from "../db/seed.js";
import { closedDates, occasions } from "../db/schema.js";
import { placeOrder } from "../orders/capacity.js";
import type { Settings } from "./settings.js";

const { client, db } = connectTestDatabase();
afterAll(() => client.end());

// Wednesday 2 Dec 2026, 09:00 in Denmark.
const NOW = new Date("2026-12-02T08:00:00Z");
const app = buildApp({
  getDatabase: () => db,
  now: () => NOW,
  pingDatabase: async () => 1,
  mailer: null,
  getStripeIps: async () => null,
  paymentProvider: null,
});

let cookie = "";
const get = async () =>
  (
    await app.inject({
      method: "GET",
      url: "/vaerksted/settings",
      headers: { cookie, "x-nn-admin": "1" },
    })
  ).json() as Settings;
const put = (body: Settings) =>
  app.inject({
    method: "PUT",
    url: "/vaerksted/settings",
    headers: { cookie, "x-nn-admin": "1" },
    payload: body,
  });
const dates = async () =>
  (
    (await app.inject({ method: "GET", url: "/delivery/dates" })).json() as {
      dates: string[];
    }
  ).dates;

beforeEach(async () => {
  await resetCatalog(db);
  await db.execute(sql`truncate sessions`);
  await seed(db);
  cookie = await ownerCookie(db, NOW);
});

describe("B6 settings", () => {
  it("needs her session", async () => {
    cookie = "";
    const res = await app.inject({ method: "GET", url: "/vaerksted/settings" });
    expect(res.statusCode).toBe(401);
  });

  it("shows the current settings, with the three limits apart", async () => {
    const s = await get();
    expect(s).toMatchObject({
      deliveriesPerDay: expect.any(Number),
      funeralsPerDay: 10,
      pickupsPerSlot: expect.any(Number),
      sameDayCutoff: expect.stringMatching(/^\d\d:\d\d$/),
    });
    expect(s.postcodes.length).toBeGreaterThan(0);
  });

  it("a closed day leaves the storefront's dates, and its orders are reported", async () => {
    expect(await dates()).toContain("2026-12-04");
    const [occasion] = await db
      .select({ id: occasions.id })
      .from(occasions)
      .limit(1);
    const placed = await placeOrder(
      db,
      {
        token: "luk",
        source: "phone",
        paymentChannel: "at_pickup",
        paymentState: "unpaid",
        buyerName: "Lise",
        buyerEmail: null,
        buyerPhone: "40506070",
        fulfilment: "pickup",
        fulfilmentDate: "2026-12-04",
        pickupSlotHour: 14,
        deliveryFeeOere: 0,
        totalOere: 30000,
      },
      [
        {
          lineNo: 1,
          occasionId: occasion!.id,
          occasionName: "Fødselsdag",
          tier: "lille",
          quantity: 1,
          unitPriceOere: 30000,
          cardMessage: "",
          cardPriceOere: 0,
          wish: "",
        },
      ],
      NOW,
    );
    expect(placed.ok).toBe(true);

    const s = await get();
    const res = await put({
      ...s,
      closedDates: [{ date: "2026-12-04", reason: "Ferie" }],
    });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({
      ordersOnClosedDays: [{ date: "2026-12-04", count: 1 }],
    });
    expect(await dates()).not.toContain("2026-12-04");
  });

  it("a lower limit fills the day sooner", async () => {
    const s = await get();
    await put({ ...s, deliveriesPerDay: 1 });
    const [occasion] = await db
      .select({ id: occasions.id })
      .from(occasions)
      .where(eq(occasions.isFuneral, false))
      .limit(1);
    const delivery = (token: string) =>
      placeOrder(
        db,
        {
          token,
          source: "web",
          paymentChannel: "stripe",
          buyerName: "Mette",
          buyerEmail: "mette@eksempel.dk",
          buyerPhone: "12345678",
          fulfilment: "delivery",
          fulfilmentDate: "2026-12-04",
          deliveryFeeOere: 8000,
          totalOere: 38000,
          recipientName: "Ane",
          recipientAddress: "Vej 1, 4300 Holbæk",
          recipientPostcode: "4300",
          notHome: "neighbour",
        },
        [
          {
            lineNo: 1,
            occasionId: occasion!.id,
            occasionName: "x",
            tier: "lille",
            quantity: 1,
            unitPriceOere: 30000,
            cardMessage: "",
            cardPriceOere: 0,
            wish: "",
          },
        ],
        NOW,
      );
    expect((await delivery("a")).ok).toBe(true);
    expect(await delivery("b")).toEqual({ ok: false, reason: "day_full" });
  });

  it("a removed postcode is no longer delivered to", async () => {
    const s = await get();
    const gone = s.postcodes[0]!.postcode;
    await put({ ...s, postcodes: s.postcodes.slice(1) });
    const check = (
      await app.inject({ method: "GET", url: `/delivery/postcodes/${gone}` })
    ).json() as { inZone: boolean };
    expect(check.inZone).toBe(false);
  });

  it("refuses what cannot be right, and changes nothing", async () => {
    const s = await get();
    for (const wrong of [
      { ...s, openingHours: { mon: ["17:00", "10:00"] } },
      { ...s, closedDates: [{ date: "2026-12-01", reason: "" }] },
      { ...s, deliveryWeekdays: [] },
      { ...s, pickupsPerSlot: 0 },
      { ...s, postcodes: [] },
    ]) {
      expect((await put(wrong as Settings)).statusCode).toBe(400);
    }
    expect(await get()).toEqual(s);
  });

  it("keeps past closed days as history", async () => {
    await db.insert(closedDates).values({ date: "2026-11-20", reason: "" });
    const s = await get();
    await put({ ...s, closedDates: [] });
    const left = await db.select({ date: closedDates.date }).from(closedDates);
    expect(left).toEqual([{ date: "2026-11-20" }]);
  });
});
