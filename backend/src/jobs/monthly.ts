// E2, the month's sales by email (Felix's frame in v2, replacing the B7
// screen; DD-16: no screen she has to remember to open; spec back-office
// "Sales overview"). Sent by the morning job on the first morning of a new
// month, or the first morning after it if that run failed: the month sent
// is stored, so it goes once.
import { and, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import type { Db } from "../catalog/queries.js";
import { orderLines, orders, owner, shopSettings } from "../db/schema.js";
import { escapeHtml, type Mailer } from "../email/order-emails.js";
import { formatKroner } from "../lib/money.js";
import { getShopDetails } from "../shop/details.js";

/** Orders she made and was paid for, or will be at pickup. */
const COUNTED = ["paid", "unpaid"] as const;

const monthName = (month: string) =>
  new Intl.DateTimeFormat("da-DK", { month: "long", timeZone: "UTC" }).format(
    new Date(`${month}-15T12:00:00Z`),
  );

/** "2026-12" → "2026-11". */
export function previousMonth(month: string): string {
  const d = new Date(`${month}-15T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - 1);
  return d.toISOString().slice(0, 7);
}

const lastDay = (month: string) => {
  const d = new Date(`${month}-01T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + 1);
  d.setUTCDate(0);
  return d.toISOString().slice(0, 10);
};

/** A month's figures: web, phone and counter all count (spec). */
export async function monthFigures(db: Db, month: string) {
  const inMonth = and(
    gte(orders.fulfilmentDate, `${month}-01`),
    lte(orders.fulfilmentDate, lastDay(month)),
    inArray(orders.paymentState, [...COUNTED]),
  );
  const [totals] = await db
    .select({
      count: sql<number>`count(*)::int`,
      revenue: sql<number>`coalesce(sum(${orders.totalOere}), 0)::int`,
      delivered: sql<number>`count(*) filter (where ${orders.fulfilment} = 'delivery')::int`,
      pickedUp: sql<number>`count(*) filter (where ${orders.fulfilment} = 'pickup' and ${orders.source} <> 'shop')::int`,
      inShop: sql<number>`count(*) filter (where ${orders.source} = 'shop')::int`,
    })
    .from(orders)
    .where(inMonth);
  const top = await db
    .select({
      name: orderLines.occasionName,
      sold: sql<number>`sum(${orderLines.quantity})::int`,
    })
    .from(orderLines)
    .innerJoin(orders, eq(orders.id, orderLines.orderId))
    .where(inMonth)
    .groupBy(orderLines.occasionName)
    .orderBy(desc(sql`sum(${orderLines.quantity})`), orderLines.occasionName);
  // Custom-amount bouquets as their own row: the change's success measure
  // (custom-amount proposal: how many people use it, and for how much).
  const [custom] = await db
    .select({
      sold: sql<number>`coalesce(sum(${orderLines.quantity}), 0)::int`,
      revenue: sql<number>`coalesce(sum(${orderLines.quantity} * ${orderLines.unitPriceOere}), 0)::int`,
    })
    .from(orderLines)
    .innerJoin(orders, eq(orders.id, orderLines.orderId))
    .where(and(inMonth, eq(orderLines.tier, "eget")));
  return { ...totals!, top, custom: custom! };
}

export async function monthlyReportEmail(db: Db, month: string) {
  const now = await monthFigures(db, month);
  const before = await monthFigures(db, previousMonth(month));
  const name = monthName(month);
  const Name = name.charAt(0).toUpperCase() + name.slice(1);
  const prevName = monthName(previousMonth(month));
  const PrevName = prevName.charAt(0).toUpperCase() + prevName.slice(1);
  const orderWord = (n: number) => (n === 1 ? "ordre" : "ordrer");

  const subject = `Din måned i webshoppen – ${name}`;
  const lead = `${now.count} ${orderWord(now.count)} · ${formatKroner(now.revenue)} inkl. moms`;
  const compare = `${PrevName}: ${before.count} ${orderWord(before.count)} · ${formatKroner(before.revenue)}`;
  const split = [
    `${now.delivered} leveret`,
    `${now.pickedUp} hentet i butikken`,
    // Sales in the shop are not in the frame; shown only when there are any.
    ...(now.inShop > 0 ? [`${now.inShop} solgt i butikken`] : []),
  ].join(", ");
  const top = now.top.map((t) => `${t.name} ${t.sold}`).join(" · ");
  const custom =
    now.custom.sold > 0
      ? `Eget beløb: ${now.custom.sold} ${now.custom.sold === 1 ? "buket" : "buketter"} for ${formatKroner(now.custom.revenue)}`
      : "";
  const footer = "Bogføringen sker som nu i dit regnskabsprogram.";

  const text = [
    Name,
    "",
    lead,
    "",
    compare,
    split,
    ...(top ? ["", "Mest solgt", top] : []),
    ...(custom ? ["", custom] : []),
    "",
    footer,
  ].join("\n");
  const e = escapeHtml;
  const html = `<!doctype html><html lang="da"><body style="margin:0;background:#f7f4ef;color:#2d2a26;font-family:Inter,Arial,sans-serif;font-size:16px;line-height:1.5">
<div style="max-width:402px;margin:0 auto;padding:32px 24px">
<h1 style="font-family:'Ancizar Serif',Georgia,serif;font-size:28px;line-height:1.2;margin:0 0 16px">${e(Name)}</h1>
<p style="margin:0 0 16px;font-size:20px;font-weight:600">${e(lead)}</p>
<p style="margin:0 0 16px">${e(compare)}<br>${e(split)}</p>
${top ? `<p style="margin:0 0 16px">Mest solgt<br>${e(top)}</p>` : ""}
${custom ? `<p style="margin:0 0 16px">${e(custom)}</p>` : ""}
<p style="margin:0;font-size:14px">${e(footer)}</p>
</div></body></html>`;
  return { subject, html, text };
}

/**
 * Sends last month's E2 once: on the first morning of a month, or a later
 * morning if that failed. Returns the month sent, or null.
 */
export async function sendMonthlyReport(
  db: Db,
  mailer: Mailer | null,
  today: string,
): Promise<string | null> {
  if (!mailer) return null;
  const month = previousMonth(today.slice(0, 7));
  const [settings] = await db
    .select({ sentFor: shopSettings.monthlyReportFor })
    .from(shopSettings);
  if (!settings || (settings.sentFor && settings.sentFor >= month)) return null;
  // To her own login address; the slip address may be the printer's.
  const [account] = await db.select({ email: owner.loginEmail }).from(owner);
  const to = account?.email ?? (await getShopDetails(db)).ordersEmail;
  if (!to) return null;
  const mail = await monthlyReportEmail(db, month);
  await mailer.send({ to, ...mail });
  await db.update(shopSettings).set({ monthlyReportFor: month });
  return month;
}
