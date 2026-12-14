// Retention (GDPR art. 5(1)(e), hardening 10 Dec; docs/gdpr.md "Retention").
// Run by the morning job once a day; running it twice deletes nothing more.
//
// - Orders, with their lines, emails and print jobs: kept for the
//   bookkeeping law's five years after the end of the year they were placed
//   in, then deleted (the privacy policy's promise). Calendar year = the
//   shop's financial year; to change if hers differs.
// - Checkouts that were never paid (expired): no bookkeeping reason to keep
//   them. 30 days, so she can still help someone whose payment failed.
// - Sign-in leftovers and rate-limit counters: as soon as they have expired.
import { and, eq, lt, or } from "drizzle-orm";
import type { Db } from "../catalog/queries.js";
import {
  authChallenges,
  loginCodes,
  orders,
  rateLimitHits,
  sessions,
} from "../db/schema.js";

export const UNPAID_CHECKOUT_DAYS = 30;
export const BOOKKEEPING_YEARS = 5;

const DAY = 86_400_000;

/** The first moment from which orders placed before it may go. */
export function bookkeepingCutoff(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear() - BOOKKEEPING_YEARS, 0, 1));
}

export async function applyRetention(db: Db, now: Date) {
  const expired = await db
    .delete(orders)
    .where(
      and(
        eq(orders.paymentState, "expired"),
        lt(
          orders.createdAt,
          new Date(now.getTime() - UNPAID_CHECKOUT_DAYS * DAY),
        ),
      ),
    )
    .returning({ id: orders.id });
  const old = await db
    .delete(orders)
    .where(lt(orders.createdAt, bookkeepingCutoff(now)))
    .returning({ id: orders.id });
  await db.delete(sessions).where(lt(sessions.expiresAt, now));
  await db.delete(authChallenges).where(lt(authChallenges.expiresAt, now));
  await db
    .delete(loginCodes)
    .where(
      or(
        lt(loginCodes.expiresAt, new Date(now.getTime() - 7 * DAY)),
        lt(loginCodes.createdAt, new Date(now.getTime() - 7 * DAY)),
      ),
    );
  await db
    .delete(rateLimitHits)
    .where(lt(rateLimitHits.windowStart, new Date(now.getTime() - DAY)));
  return { unpaidCheckouts: expired.length, pastBookkeeping: old.length };
}
