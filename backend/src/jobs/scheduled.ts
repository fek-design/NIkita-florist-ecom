// Scheduled jobs (design decision 10, D-012), called by GitHub Actions
// through POST /jobs/:name with JOB_SECRET:
//   every 15 minutes: expire-orders (exists) and retry-emails;
//   at about 06:30:   morning (pickup reminders, the morning sheet for the
//                     printer, sold out cleared: Felix 2 Dec, DD-52; and on
//                     a new month, last month's sales by email, E2; and
//                     retention, retention.ts).
// Every job may run twice without harm: the outbox and the print queue
// refuse doubles, and clearing sold out twice changes nothing.
import { and, asc, eq, gt, inArray, isNotNull, lt } from "drizzle-orm";
import type { Db } from "../catalog/queries.js";
import { emailOutbox, occasions, orders, printJobs } from "../db/schema.js";
import {
  loadOrders,
  pickupReminderEmail,
  type Mailer,
} from "../email/order-emails.js";
import { danishDate } from "../lib/danish-time.js";
import { sendMonthlyReport } from "./monthly.js";
import { applyRetention } from "./retention.js";

/** A failed email is tried this many times in all, then left for a person. */
export const MAX_ATTEMPTS = 5;
/** Older than this, an unsent email is no use any more (the day has passed). */
const RETRY_HOURS = 48;

/** Sends what is pending or failed in the outbox, oldest first. */
export async function retryEmails(
  db: Db,
  mailer: Mailer | null,
  now: Date,
): Promise<{ sent: number; failed: number }> {
  const result = { sent: 0, failed: 0 };
  if (!mailer) return result;
  const since = new Date(now.getTime() - RETRY_HOURS * 3600_000);
  const rows = await db
    .select()
    .from(emailOutbox)
    .where(
      and(
        inArray(emailOutbox.status, ["pending", "failed"]),
        lt(emailOutbox.attempts, MAX_ATTEMPTS),
        gt(emailOutbox.createdAt, since),
      ),
    )
    .orderBy(asc(emailOutbox.createdAt))
    .limit(50);
  for (const row of rows) {
    try {
      await mailer.send({
        to: row.toAddress,
        ...(row.replyTo ? { replyTo: row.replyTo } : {}),
        subject: row.subject,
        html: row.html,
        text: row.text,
      });
      await db
        .update(emailOutbox)
        .set({ status: "sent", attempts: row.attempts + 1, sentAt: now })
        .where(eq(emailOutbox.id, row.id));
      result.sent++;
    } catch (error) {
      await db
        .update(emailOutbox)
        .set({
          status: "failed",
          attempts: row.attempts + 1,
          lastError: String(error).slice(0, 500),
        })
        .where(eq(emailOutbox.id, row.id));
      result.failed++;
    }
  }
  return result;
}

/**
 * The reminders for today's pickups (DD-18): paid web orders with an email,
 * written to the outbox once each, sent now if mail works (the retry job
 * catches the rest). Phone orders have no email; she spoke to them.
 */
export async function sendPickupReminders(
  db: Db,
  mailer: Mailer | null,
  today: string,
  now: Date,
): Promise<{ queued: number; sent: number }> {
  const result = { queued: 0, sent: 0 };
  const due = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(
        eq(orders.fulfilmentDate, today),
        eq(orders.fulfilment, "pickup"),
        eq(orders.paymentState, "paid"),
        eq(orders.source, "web"),
        isNotNull(orders.buyerEmail),
      ),
    );
  if (due.length === 0) return result;
  for (const data of await loadOrders(
    db,
    due.map((d) => d.id),
  )) {
    const mail = pickupReminderEmail(data);
    if (!mail.to) continue;
    const [row] = await db
      .insert(emailOutbox)
      .values({
        orderId: data.order.id,
        kind: "pickup_reminder",
        toAddress: mail.to,
        replyTo: mail.replyTo ?? null,
        subject: mail.subject,
        html: mail.html,
        text: mail.text,
      })
      .onConflictDoNothing()
      .returning({ id: emailOutbox.id });
    if (!row) continue; // already reminded today
    result.queued++;
    if (!mailer) continue;
    try {
      await mailer.send(mail);
      await db
        .update(emailOutbox)
        .set({ status: "sent", attempts: 1, sentAt: now })
        .where(eq(emailOutbox.id, row.id));
      result.sent++;
    } catch (error) {
      await db
        .update(emailOutbox)
        .set({
          status: "failed",
          attempts: 1,
          lastError: String(error).slice(0, 500),
        })
        .where(eq(emailOutbox.id, row.id));
    }
  }
  return result;
}

/** One morning sheet per day for the printer; never twice for a date. */
export async function queueMorningSheet(
  db: Db,
  today: string,
  at: Date,
): Promise<boolean> {
  const [already] = await db
    .select({ id: printJobs.id })
    .from(printJobs)
    .where(and(eq(printJobs.kind, "morning"), eq(printJobs.forDate, today)));
  if (already) return false;
  await db
    .insert(printJobs)
    .values({ kind: "morning", forDate: today, createdAt: at });
  return true;
}

/** "Udsolgt i dag" is true for one day only (Felix, 2 Dec, DD-52). */
export async function clearSoldOut(db: Db, at: Date): Promise<number> {
  const cleared = await db
    .update(occasions)
    .set({ isSoldOut: false, updatedAt: at })
    .where(eq(occasions.isSoldOut, true))
    .returning({ id: occasions.id });
  return cleared.length;
}

export async function morningJob(
  db: Db,
  options: { mailer: Mailer | null; printer: boolean },
  now: Date,
) {
  const today = danishDate(now);
  return {
    today,
    reminders: await sendPickupReminders(db, options.mailer, today, now),
    morningSheet: options.printer
      ? await queueMorningSheet(db, today, now)
      : false,
    soldOutCleared: await clearSoldOut(db, now),
    // E2, last month's sales, once (v2 replaces the Salg screen).
    monthlyReport: await sendMonthlyReport(db, options.mailer, today).catch(
      () => null,
    ),
    // GDPR retention (docs/gdpr.md): deletes what has outlived its reason.
    retention: await applyRetention(db, now),
  };
}
