// Star CloudPRNT against a simulated printer (spec order-printing): poll,
// fetch, confirm, offered again when unconfirmed, the wrong secret.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { buildApp } from "../build-app.js";
import { connectTestDatabase } from "../test/test-database.js";
import { resetCatalog } from "../test/reset.js";
import { ownerCookie } from "../test/owner-session.js";
import { seed } from "../db/seed.js";
import { occasions, printJobs } from "../db/schema.js";
import { placeOrder } from "../orders/capacity.js";
import { queueSlips } from "./cloudprnt.js";

const { client, db } = connectTestDatabase();
afterAll(() => client.end());

let clock = new Date("2026-12-01T07:00:00Z");
const options = {
  getDatabase: () => db,
  now: () => clock,
  pingDatabase: async () => 1,
  mailer: null,
  frontendUrl: "https://shop.test",
  getStripeIps: async () => null,
  paymentProvider: null,
};
const app = buildApp({ ...options, printerSecret: "printer-hemmelighed" });

const AUTH = {
  authorization: `Basic ${Buffer.from("star:printer-hemmelighed").toString("base64")}`,
};
const MAC = "00:11:62:aa:bb:cc";
const poll = (headers: Record<string, string> = AUTH) =>
  app.inject({
    method: "POST",
    url: "/cloudprnt",
    headers,
    payload: {
      status: "23 6 0 0 0 0 0 0 0 ",
      printerMAC: MAC,
      statusCode: "200%20OK",
    },
  });
const fetchJob = (token: string) =>
  app.inject({
    method: "GET",
    url: `/cloudprnt?mac=${MAC}&type=image/png&token=${token}`,
    headers: AUTH,
  });
const confirm = (token: string, code = "200%20OK") =>
  app.inject({
    method: "DELETE",
    url: `/cloudprnt?mac=${MAC}&code=${code}&token=${token}`,
    headers: AUTH,
  });

async function paidOrder(card = "Kh. familien") {
  const [occ] = await db
    .select()
    .from(occasions)
    .where(eq(occasions.slug, "bisaettelse"));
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
      fulfilment: "delivery",
      fulfilmentDate: "2026-12-02",
      recipientName: "Familien Hansen",
      recipientAddress: "Skovvej 12",
      recipientPostcode: "4300",
      notHome: "door",
      deliveryFeeOere: 8000,
      totalOere: 48000,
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
        cardMessage: card,
        cardPriceOere: 2000,
        wish: "",
      },
    ],
    clock,
  );
  if (!placed.ok) throw new Error(placed.reason);
  return placed.order;
}

beforeEach(async () => {
  clock = new Date("2026-12-01T07:00:00Z");
  await resetCatalog(db);
  await db.execute(sql`truncate print_jobs, sessions`);
  await seed(db);
});

describe("the printer's sign-in", () => {
  it("asks for a password, refuses the wrong one, and hands out nothing", async () => {
    const order = await paidOrder();
    await queueSlips(db, [order.id], "slip", clock);
    const none = await poll({});
    expect(none.statusCode).toBe(401);
    expect(none.headers["www-authenticate"]).toContain("Basic");
    const wrong = await poll({
      authorization: `Basic ${Buffer.from("star:gaet").toString("base64")}`,
    });
    expect(wrong.statusCode).toBe(401);
    const strangerFetch = await app.inject({
      method: "GET",
      url: "/cloudprnt?type=image/png",
    });
    expect(strangerFetch.statusCode).toBe(401);
    const [job] = await db.select().from(printJobs);
    expect(job).toMatchObject({ sentAt: null, printedAt: null });
  });

  it("is off without a printer secret", async () => {
    const off = buildApp({ ...options, printerSecret: "" });
    expect(
      (await off.inject({ method: "POST", url: "/cloudprnt" })).statusCode,
    ).toBe(404);
  });
});

describe("a slip from poll to paper", () => {
  it("is offered, fetched as a 576 px PNG, confirmed, and never again", async () => {
    const order = await paidOrder();
    expect(await queueSlips(db, [order.id], "slip", clock)).toBe(1);
    // Stripe resends the event: still one slip.
    expect(await queueSlips(db, [order.id], "slip", clock)).toBe(0);

    const offer = (await poll()).json();
    expect(offer).toMatchObject({ jobReady: true, mediaTypes: ["image/png"] });

    const job = await fetchJob(offer.jobToken);
    expect(job.headers["content-type"]).toBe("image/png");
    expect(job.rawPayload.subarray(1, 4).toString()).toBe("PNG");
    expect(job.rawPayload.readUInt32BE(16)).toBe(576);

    expect((await confirm(offer.jobToken)).statusCode).toBe(200);
    expect((await poll()).json()).toEqual({ jobReady: false });
  });

  it("offers an unconfirmed slip again after two minutes, not before", async () => {
    await queueSlips(db, [(await paidOrder()).id], "slip", clock);
    const offer = (await poll()).json();
    await fetchJob(offer.jobToken); // fetched, then the paper ran out
    expect((await poll()).json()).toEqual({ jobReady: false });
    clock = new Date(clock.getTime() + 3 * 60_000);
    expect((await poll()).json()).toMatchObject({ jobReady: true });
  });

  it("offers it again at once when the printer reports an error", async () => {
    await queueSlips(db, [(await paidOrder()).id], "slip", clock);
    const offer = (await poll()).json();
    await fetchJob(offer.jobToken);
    await confirm(offer.jobToken, "520%20Data%20error");
    expect((await poll()).json()).toMatchObject({
      jobReady: true,
      jobToken: offer.jobToken,
    });
  });

  it("accepts the confirmation as a GET with delete", async () => {
    await queueSlips(db, [(await paidOrder()).id], "slip", clock);
    const offer = (await poll()).json();
    await fetchJob(offer.jobToken);
    await app.inject({
      method: "GET",
      url: `/cloudprnt?delete&mac=${MAC}&code=200%20OK&token=${offer.jobToken}`,
      headers: AUTH,
    });
    expect((await poll()).json()).toEqual({ jobReady: false });
  });
});

describe("Print sedler from the back office", () => {
  it("queues copies when the printer is connected, 409 when not", async () => {
    const order = await paidOrder();
    const cookie = await ownerCookie(db, clock);
    const print = () =>
      app.inject({
        method: "POST",
        url: `/vaerksted/orders/${order.id}/print`,
        headers: { cookie, "x-nn-admin": "1" },
      });
    expect((await print()).statusCode).toBe(409); // printer never polled

    await poll();
    expect((await print()).json()).toEqual({ queued: 1 });
    const day = await app.inject({
      method: "POST",
      url: "/vaerksted/days/2026-12-02/print",
      headers: { cookie, "x-nn-admin": "1" },
    });
    expect(day.json()).toEqual({ queued: 1 });
    const jobs = await db.select().from(printJobs);
    expect(jobs.map((j) => j.kind)).toEqual(["copy", "copy"]);

    clock = new Date(clock.getTime() + 6 * 60_000); // printer gone quiet
    expect((await print()).statusCode).toBe(409);
  });
});
