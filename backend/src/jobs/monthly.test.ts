// E2, the month's sales by email (v2 replaces the Salg screen; spec
// back-office "Sales overview"): web, phone and counter count; expired do
// not; last month beside it; sent once, to her login address.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { eq, sql } from "drizzle-orm";
import { connectTestDatabase } from "../test/test-database.js";
import { resetCatalog } from "../test/reset.js";
import { seed } from "../db/seed.js";
import { occasions, orderLines, orders, owner } from "../db/schema.js";
import type { Mail } from "../email/order-emails.js";
import {
  monthlyReportEmail,
  previousMonth,
  sendMonthlyReport,
} from "./monthly.js";

const { client, db } = connectTestDatabase();
afterAll(() => client.end());

let n = 0;
async function order(
  date: string,
  over: Partial<typeof orders.$inferInsert>,
  occasion = "fodselsdag",
  quantity = 1,
) {
  const [occ] = await db
    .select()
    .from(occasions)
    .where(eq(occasions.slug, occasion));
  const [o] = await db
    .insert(orders)
    .values({
      token: `m${n++}`,
      source: "web",
      paymentChannel: "stripe",
      paymentState: "paid",
      buyerName: "Mette",
      buyerEmail: "mette@eksempel.dk",
      buyerPhone: "12345678",
      fulfilment: "pickup",
      fulfilmentDate: date,
      pickupSlotHour: 14,
      deliveryFeeOere: 0,
      totalOere: 40000,
      ...over,
    })
    .returning();
  await db.insert(orderLines).values({
    orderId: o!.id,
    lineNo: 1,
    occasionId: occ!.id,
    occasionName: occ!.name,
    tier: "mellem",
    quantity,
    unitPriceOere: 40000,
    cardMessage: "",
    cardPriceOere: 0,
    wish: "",
  });
  return o!.id;
}

const delivery = {
  fulfilment: "delivery" as const,
  pickupSlotHour: null,
  recipientName: "Ane",
  recipientAddress: "Vej 1",
  recipientPostcode: "4300",
  notHome: "door" as const,
  deliveryFeeOere: 8000,
  totalOere: 48000,
};

beforeEach(async () => {
  await resetCatalog(db);
  await db.execute(sql`truncate owner`);
  await seed(db);
  await db
    .insert(owner)
    .values({ loginEmail: "nikita@eksempel.dk", passwordHash: "x:y" });
});

describe("E2 monthly sales", () => {
  it("counts web, phone and counter, not expired, beside the month before", async () => {
    await order("2026-11-03", delivery, "bisaettelse");
    await order("2026-11-10", {}, "fodselsdag", 2);
    await order("2026-11-12", {
      source: "phone",
      paymentChannel: "at_pickup",
      paymentState: "unpaid",
      buyerEmail: null,
    });
    await order("2026-11-20", {
      source: "shop",
      paymentChannel: "in_shop",
      pickupSlotHour: 10,
      totalOere: 25000,
    });
    await order("2026-11-21", { paymentState: "expired" });
    await order("2026-10-30", {});

    const mail = await monthlyReportEmail(db, "2026-11");
    expect(mail.subject).toBe("Din måned i webshoppen – november");
    expect(mail.text).toContain("4 ordrer · 1.530 kr. inkl. moms");
    expect(mail.text).toContain("Oktober: 1 ordre · 400 kr.");
    expect(mail.text).toContain(
      "1 leveret, 2 hentet i butikken, 1 solgt i butikken",
    );
    expect(mail.text).toContain("Mest solgt\nFødselsdag 4 · Bisættelse 1");
  });

  it("shows custom-amount bouquets as their own row", async () => {
    const id = await order("2026-11-05", { totalOere: 42500 });
    await db
      .update(orderLines)
      .set({ tier: "eget", unitPriceOere: 42500 })
      .where(eq(orderLines.orderId, id));
    await order("2026-11-06", {});
    const mail = await monthlyReportEmail(db, "2026-11");
    expect(mail.text).toContain("Eget beløb: 1 buket for 425 kr.");
    // No row in a month without any.
    expect((await monthlyReportEmail(db, "2026-10")).text).not.toContain(
      "Eget beløb",
    );
  });

  it("is sent once, on the first morning of the month, to her login", async () => {
    const sent: Mail[] = [];
    const mailer = { send: async (m: Mail) => void sent.push(m) };
    expect(await sendMonthlyReport(db, mailer, "2026-12-01")).toBe("2026-11");
    expect(await sendMonthlyReport(db, mailer, "2026-12-02")).toBeNull();
    expect(sent).toHaveLength(1);
    expect(sent[0]!.to).toBe("nikita@eksempel.dk");
    expect(previousMonth("2027-01")).toBe("2026-12");
  });

  it("tries again the next morning when sending failed", async () => {
    const failing = {
      send: async () => {
        throw new Error("SMTP down");
      },
    };
    await expect(
      sendMonthlyReport(db, failing, "2026-12-01"),
    ).rejects.toThrow();
    const sent: Mail[] = [];
    expect(
      await sendMonthlyReport(
        db,
        { send: async (m) => void sent.push(m) },
        "2026-12-02",
      ),
    ).toBe("2026-11");
  });
});
