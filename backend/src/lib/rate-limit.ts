// A fixed-window rate limit kept in Postgres (hardening, 10 Dec): the backend
// runs as Vercel functions, so a counter in memory would only see one
// instance. One upsert per request; old windows are swept now and then.
import { lt, sql } from "drizzle-orm";
import type { Db } from "../catalog/queries.js";
import { rateLimitHits } from "../db/schema.js";

export type Limit = { max: number; windowMs: number };

/** Counts one hit for `key`; true while the key is within its limit. */
export async function withinLimit(
  db: Db,
  key: string,
  limit: Limit,
  now: Date = new Date(),
): Promise<boolean> {
  const start = new Date(
    Math.floor(now.getTime() / limit.windowMs) * limit.windowMs,
  );
  const [row] = await db
    .insert(rateLimitHits)
    .values({ key, windowStart: start, count: 1 })
    .onConflictDoUpdate({
      target: [rateLimitHits.key, rateLimitHits.windowStart],
      set: { count: sql`${rateLimitHits.count} + 1` },
    })
    .returning({ count: rateLimitHits.count });
  if (Math.random() < 0.05) {
    await db
      .delete(rateLimitHits)
      .where(
        lt(rateLimitHits.windowStart, new Date(now.getTime() - 86_400_000)),
      );
  }
  return (row?.count ?? 1) <= limit.max;
}

/**
 * This machine: local development and the e2e suite, which start many
 * checkouts in a row. On Vercel the client address is never loopback,
 * because Vercel sets x-forwarded-for itself.
 */
export function isLoopback(ip: string): boolean {
  return ip === "::1" || ip.startsWith("127.") || ip === "::ffff:127.0.0.1";
}

/**
 * The caller's address. Browser calls reach the backend through the
 * frontend's /api rewrite, so the socket is Vercel's; the client is the
 * first address in x-forwarded-for (Vercel sets it), then x-real-ip.
 */
export function callerIp(
  headers: Record<string, string | string[] | undefined>,
  socketIp: string,
): string {
  const forwarded = headers["x-forwarded-for"];
  const first = (Array.isArray(forwarded) ? forwarded[0] : forwarded)
    ?.split(",")[0]
    ?.trim();
  if (first) return first;
  const real = headers["x-real-ip"];
  return typeof real === "string" && real ? real : socketIp;
}
