// "+ Ny ordre" over HTTP (spec back-office "Orders outside the webshop",
// DD-21): a phone order takes a slot, gets a slip and counts; a counter sale
// is paid, has no slip and takes no place.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { buildApp } from "../build-app.js";
import { connectTestDatabase } from "../test/test-database.js";
import { resetCatalog } from "../test/reset.js";
import { ownerCookie } from "../test/owner-session.js";
import { seed } from "../db/seed.js";
import {
  occasions,
  orderLines,
  orders,
  printJobs,
  shopSettings,
} from "../db/schema.js";
import type { Mail } from "../email/order-emails.js";

const { client, db } = connectTestDatabase();
afterAll(() => client.end());

// Tuesday 1 Dec 2026, 09:00 in Denmark.
const NOW = new Date("2026-12-01T08:00:00Z");
const mails: Mail[] = [];
const app = buildApp({
  getDatabase: () => db,
  now: () => NOW,
  pingDatabase: async () => 1,
  mailer: { send: async (m) => void mails.push(m) },
  ownerEmail: "ejer@eksempel.dk",
  frontendUrl: "https://shop.test",
  getStripeIps: async () => null,
  paymentProvider: null,
  printerSecret: "printer",
});

let cookie = "";
let occasionId = 0;
const till = (payload: object) =>
  app.inject({
    method: "POST",
    url: "/vaerksted/orders",
    headers: { cookie, "x-nn-admin": "1" },
    payload,
  });
const phone = (over: object = {}) =>
  till({
    type: "phone",
    occasionId,
    tier: "mellem",
    cardMessage: "Tillykke",
    wish: "Hvide roser",
    date: "2026-12-02",
    slotHour: 14,
    name: "Lise Dam",
    phone: "40 50 60 70",
    ...over,
  });

beforeEach(async () => {
  mails.length = 0;
  await resetCatalog(db);
  await db.execute(sql`truncate sessions, print_jobs`);
  await seed(db);
  cookie = await ownerCookie(db, NOW);
  const [occ] = await db
    .select()
    .from(occasions)
    .where(eq(occasions.slug, "fodselsdag"));
  occasionId = occ!.id;
});

describe("a phone order", () => {
  it("is a pickup to pay at pickup, priced like the web, with a slip", async () => {
    const res = await phone();
    expect(res.statusCode).toBe(201);
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, res.json().id));
    expect(order).toMatchObject({
      source: "phone",
      paymentState: "unpaid",
      paymentChannel: "at_pickup",
      fulfilment: "pickup",
      pickupSlotHour: 14,
      buyerName: "Lise Dam",
    });
    const [settings] = await db.select().from(shopSettings);
    // The bouquet's price plus the card, as on the web (DD-22).
    expect(order!.totalOere).toBeGreaterThan(settings!.cardPriceOere);
    // Her slip by email (no buyer email, so no confirmation) and the printer.
    expect(mails.map((m) => m.to)).toEqual(["ejer@eksempel.dk"]);
    expect(mails[0]!.text).toContain("BETALES VED AFHENTNING");
    expect(mails[0]!.text).toContain("KORT: Tillykke");
    expect(await db.select().from(printJobs)).toHaveLength(1);
  });

  it("takes a custom amount, and the slip says what to make it for", async () => {
    // Fødselsdag's Lille is 250 kr. as seeded; the card is added on top.
    const res = await phone({ tier: "eget", amountOere: 42500 });
    expect(res.statusCode).toBe(201);
    const [line] = await db
      .select()
      .from(orderLines)
      .where(eq(orderLines.orderId, res.json().id));
    expect(line).toMatchObject({ tier: "eget", unitPriceOere: 42500 });
    expect(mails[0]!.text).toContain("FØDSELSDAG · EGET BELØB 425 KR.");
    expect(await db.select().from(printJobs)).toHaveLength(1);
  });

  it("refuses a custom amount below Lille's price, like the shop", async () => {
    const res = await phone({ tier: "eget", amountOere: 10000 });
    expect(res.statusCode).toBe(400);
    expect(res.json().problems).toEqual([
      { code: "custom_amount_out_of_range", line: 1 },
    ]);
  });

  it("keeps the custom amount when the webshop's switch is off", async () => {
    await db.update(shopSettings).set({ customAmountEnabled: false });
    const res = await phone({ tier: "eget", amountOere: 42500 });
    expect(res.statusCode).toBe(201);
  });

  it("can be marked as already paid (MobilePay)", async () => {
    const res = await phone({ paid: true });
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, res.json().id));
    expect(order).toMatchObject({ paymentState: "paid" });
  });

  it("takes a place in its slot: a full slot refuses the next", async () => {
    await db.update(shopSettings).set({ pickupsPerSlot: 1 });
    expect((await phone()).statusCode).toBe(201);
    expect((await phone({ name: "Ny kunde" })).statusCode).toBe(409);
    // The storefront sees the slot as full too.
    const slots = await app.inject({
      method: "GET",
      url: "/pickup/slots?date=2026-12-02",
    });
    expect(
      slots.json().slots.find((s: { hour: number }) => s.hour === 14),
    ).toMatchObject({ available: false });
  });

  it("needs a name, a phone number and an open slot", async () => {
    const res = await phone({ name: " ", phone: "12", slotHour: undefined });
    expect(res.statusCode).toBe(400);
    expect(res.json().problems).toEqual(["name", "phone", "slot"]);
    // A Sunday: closed, so no slot.
    expect((await phone({ date: "2026-12-06" })).statusCode).toBe(400);
  });
});

describe("what the till offers", () => {
  it("lists visible occasions with each size's price and the card price", async () => {
    const res = await app.inject({
      method: "GET",
      url: "/vaerksted/till",
      headers: { cookie },
    });
    const body = res.json();
    const birthday = body.occasions.find(
      (o: { id: number }) => o.id === occasionId,
    );
    expect(birthday.tiers.map((t: { tier: string }) => t.tier)).toEqual([
      "lille",
      "mellem",
      "stor",
    ]);
    expect(body.cardPriceOere).toBeGreaterThan(0);
  });
});

describe("a sale in the shop", () => {
  it("is paid, today, without a slip, and takes no place", async () => {
    const res = await till({ type: "shop", occasionId, tier: "lille" });
    expect(res.statusCode).toBe(201);
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.id, res.json().id));
    expect(order).toMatchObject({
      source: "shop",
      paymentState: "paid",
      fulfilmentDate: "2026-12-01",
    });
    expect(mails).toHaveLength(0);
    expect(await db.select().from(printJobs)).toHaveLength(0);
    // It took no place: with room for one order today, a phone order for
    // today still fits.
    await db.update(shopSettings).set({ dailyCapacity: 1 });
    expect((await phone({ date: "2026-12-01" })).statusCode).toBe(201);
  });

  it("answers 401 without a session", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/vaerksted/orders",
      headers: { "x-nn-admin": "1" },
      payload: { type: "shop", occasionId, tier: "lille" },
    });
    expect(res.statusCode).toBe(401);
  });
});
