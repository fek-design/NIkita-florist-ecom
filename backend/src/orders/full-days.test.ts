import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { buildApp } from "../build-app.js";
import { connectTestDatabase } from "../test/test-database.js";
import { resetCatalog } from "../test/reset.js";
import { seed } from "../db/seed.js";
import { occasions, shopSettings } from "../db/schema.js";
import { placeOrder } from "./capacity.js";

// The calendar's full days (agent walkthroughs 10 Dec, A2): a day that
// checkout would refuse is never offered.
describe("GET /delivery/full-days", () => {
  const { client, db } = connectTestDatabase();
  afterAll(() => client.end());
  // 10:00 Danish time on Monday 23 Nov 2026.
  const NOW = new Date("2026-11-23T09:00:00Z");
  const app = buildApp({
    getDatabase: () => db,
    now: () => NOW,
    pingDatabase: async () => 1,
  });

  async function deliver(slug: string, date: string, token: string) {
    const [occasion] = await db
      .select()
      .from(occasions)
      .where(eq(occasions.slug, slug));
    const result = await placeOrder(
      db,
      {
        token,
        source: "web",
        paymentChannel: "stripe",
        paymentState: "paid",
        buyerName: "Lise",
        buyerEmail: "lise@example.com",
        buyerPhone: "40506070",
        fulfilment: "delivery",
        fulfilmentDate: date,
        recipientName: "Inge Hansen",
        recipientAddress: "Smedelundsgade 1",
        recipientPostcode: "4300",
        notHome: "door",
        deliveryFeeOere: 8000,
        totalOere: 33000,
      },
      [
        {
          lineNo: 1,
          occasionId: occasion!.id,
          occasionName: occasion!.name,
          tier: "lille",
          quantity: 1,
          unitPriceOere: 25000,
          cardMessage: "",
          cardPriceOere: 0,
          wish: "",
        },
      ],
      NOW,
    );
    expect(result.ok).toBe(true);
  }

  beforeEach(async () => {
    await resetCatalog(db);
    await seed(db);
    await db.update(shopSettings).set({ dailyCapacity: 1, funeralCapacity: 1 });
  });

  it("lists nothing while every day has room, uncached", async () => {
    const res = await app.inject({ url: "/delivery/full-days?slugs=tak" });
    expect(res.statusCode).toBe(200);
    expect(res.headers["cache-control"]).toBe("no-store");
    expect(res.json()).toEqual({ dates: [] });
  });

  it("lists a day once ordinary deliveries fill it, but not for a funeral bouquet", async () => {
    await deliver("tak", "2026-11-25", "t1");
    expect(
      (await app.inject({ url: "/delivery/full-days?slugs=tak" })).json(),
    ).toEqual({ dates: ["2026-11-25"] });
    // Funeral deliveries have their own limit (DD-43).
    expect(
      (
        await app.inject({ url: "/delivery/full-days?slugs=bisaettelse" })
      ).json(),
    ).toEqual({ dates: [] });
  });

  it("counts a funeral day against funeral bouquets only", async () => {
    await deliver("bisaettelse", "2026-11-26", "t2");
    expect(
      (
        await app.inject({
          url: "/delivery/full-days?slugs=tak,bisaettelse",
        })
      ).json(),
    ).toEqual({ dates: ["2026-11-26"] });
    expect(
      (await app.inject({ url: "/delivery/full-days?slugs=tak" })).json(),
    ).toEqual({ dates: [] });
  });

  it("refuses slugs with other characters", async () => {
    const res = await app.inject({ url: "/delivery/full-days?slugs=a;b" });
    expect(res.statusCode).toBe(400);
  });
});
