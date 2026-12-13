// The scheduled jobs over HTTP, as GitHub Actions calls them (task 10.1):
// retry-emails and morning (pickup reminders, the morning sheet, sold out
// cleared). Each may run twice without doing anything twice.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { buildApp } from "../build-app.js";
import { connectTestDatabase } from "../test/test-database.js";
import { resetCatalog } from "../test/reset.js";
import { seed } from "../db/seed.js";
import { emailOutbox, occasions, printJobs } from "../db/schema.js";
import type { Mail } from "../email/order-emails.js";
import { placeOrder } from "../orders/capacity.js";
import { MAX_ATTEMPTS } from "./scheduled.js";

const { client, db } = connectTestDatabase();
afterAll(() => client.end());

// Wednesday 2 Dec 2026, 06:30 in Denmark.
const NOW = new Date("2026-12-02T05:30:00Z");
const SECRET = "job-hemmelighed";
const sent: Mail[] = [];
let mailWorks = true;
const mailer = {
  send: async (m: Mail) => {
    if (!mailWorks) throw new Error("SMTP down");
    sent.push(m);
  },
};
const base = {
  getDatabase: () => db,
  now: () => NOW,
  pingDatabase: async () => 1,
  jobSecret: SECRET,
  mailer,
  frontendUrl: "https://shop.test",
  getStripeIps: async () => null,
  paymentProvider: null,
};
const app = buildApp({ ...base, printerSecret: "printer" });
const noPrinter = buildApp({ ...base, printerSecret: "" });

const run = (name: string, on = app) =>
  on.inject({
    method: "POST",
    url: `/jobs/${name}`,
    headers: { authorization: `Bearer ${SECRET}` },
  });

async function order(over: object = {}) {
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
      fulfilmentDate: "2026-12-02",
      pickupSlotHour: 14,
      deliveryFeeOere: 0,
      totalOere: 40000,
      stripeSessionId: `cs_${Math.random()}`,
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
        cardMessage: "",
        cardPriceOere: 0,
        wish: "",
      },
    ],
    NOW,
  );
  if (!placed.ok) throw new Error(placed.reason);
  return placed.order;
}

beforeEach(async () => {
  sent.length = 0;
  mailWorks = true;
  await resetCatalog(db);
  await db.execute(sql`truncate print_jobs`);
  await seed(db);
});

describe("job access", () => {
  it("refuses a call without the secret", async () => {
    const res = await app.inject({ method: "POST", url: "/jobs/morning" });
    expect(res.statusCode).toBe(401);
  });
});

describe("retry-emails", () => {
  it("sends what failed, and gives up after the last attempt", async () => {
    const o = await order();
    await db.insert(emailOutbox).values([
      {
        orderId: o.id,
        kind: "confirmation",
        toAddress: "mette@eksempel.dk",
        replyTo: "butik@eksempel.dk",
        subject: "Tak",
        html: "<p>Tak</p>",
        text: "Tak",
        status: "failed",
        attempts: 1,
        createdAt: NOW,
      },
      {
        orderId: o.id,
        kind: "owner_slip",
        toAddress: "ejer@eksempel.dk",
        subject: "Seddel",
        html: "<p>Seddel</p>",
        text: "Seddel",
        status: "failed",
        attempts: MAX_ATTEMPTS,
        createdAt: NOW,
      },
    ]);
    const res = await run("retry-emails");
    expect(res.json()).toMatchObject({ result: { sent: 1, failed: 0 } });
    expect(sent.map((m) => m.subject)).toEqual(["Tak"]);
    expect(sent[0]!.replyTo).toBe("butik@eksempel.dk");
    expect((await run("retry-emails")).json()).toMatchObject({
      result: { sent: 0 },
    });
  });

  it("counts a failed try and keeps the email for the next run", async () => {
    const o = await order();
    await db.insert(emailOutbox).values({
      orderId: o.id,
      kind: "confirmation",
      toAddress: "mette@eksempel.dk",
      subject: "Tak",
      html: "",
      text: "Tak",
      status: "pending",
      createdAt: NOW,
    });
    mailWorks = false;
    await run("retry-emails");
    const [row] = await db.select().from(emailOutbox);
    expect(row).toMatchObject({ status: "failed", attempts: 1 });
  });
});

describe("morning", () => {
  it("reminds today's web pickups once, with the slot and the address", async () => {
    await order();
    await order({
      source: "phone",
      paymentChannel: "at_pickup",
      paymentState: "unpaid",
      buyerEmail: null,
      stripeSessionId: null,
      pickupSlotHour: 15,
    });
    await order({ fulfilmentDate: "2026-12-03" });
    const res = await run("morning");
    expect(res.json()).toMatchObject({
      result: { today: "2026-12-02", reminders: { queued: 1, sent: 1 } },
    });
    // Only the reminders (the morning may also send last month's E2).
    const reminders = () =>
      sent.filter((m) => m.subject.startsWith("Din buket"));
    expect(reminders()).toHaveLength(1);
    expect(reminders()[0]!.subject).toBe("Din buket er klar i dag kl. 14–15");
    // E1 as drawn: greeting by first name, the bouquet, the slot, where.
    expect(reminders()[0]!.text).toContain(
      "Hej Mette. Din buket, Fødselsdag · Mellem, ligger klar til dig i dag mellem kl. 14 og 15.",
    );
    expect(reminders()[0]!.text).toContain("Tuse");
    expect(reminders()[0]!.replyTo).toBeTruthy();
    expect(reminders()[0]!.text).toMatch(
      /Ordre #\d+ · Betalt 400 kr\. inkl\. moms/,
    );

    await run("morning");
    expect(reminders()).toHaveLength(1);
  });

  it("clears sold out for the new day", async () => {
    await db
      .update(occasions)
      .set({ isSoldOut: true })
      .where(eq(occasions.slug, "tak"));
    const res = await run("morning");
    expect(res.json()).toMatchObject({ result: { soldOutCleared: 1 } });
    const [tak] = await db
      .select({ soldOut: occasions.isSoldOut })
      .from(occasions)
      .where(eq(occasions.slug, "tak"));
    expect(tak!.soldOut).toBe(false);
  });

  it("queues one morning sheet with a printer, none without, and the printer gets a PNG", async () => {
    await order();
    await run("morning", noPrinter);
    expect(await db.select().from(printJobs)).toHaveLength(0);

    await run("morning");
    await run("morning");
    const jobs = await db.select().from(printJobs);
    expect(jobs).toMatchObject([{ kind: "morning", forDate: "2026-12-02" }]);

    const auth = {
      authorization: `Basic ${Buffer.from("star:printer").toString("base64")}`,
    };
    const poll = await app.inject({
      method: "POST",
      url: "/cloudprnt",
      headers: auth,
      payload: { printerMAC: "00:11:62:aa:bb:cc", statusCode: "200%20OK" },
    });
    const { jobToken } = poll.json() as { jobToken: string };
    const png = await app.inject({
      method: "GET",
      url: `/cloudprnt?type=image/png&token=${jobToken}`,
      headers: auth,
    });
    expect(png.headers["content-type"]).toBe("image/png");
    expect(png.rawPayload.subarray(1, 4).toString()).toBe("PNG");
  });
});
