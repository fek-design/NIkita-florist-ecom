import { sessions } from "../db/schema.js";
import { newToken, sha256 } from "../admin/secrets.js";
import type { connectTestDatabase } from "./test-database.js";

type TestDb = ReturnType<typeof connectTestDatabase>["db"];

/** A signed-in owner for route tests: the cookie header to send. */
export async function ownerCookie(
  db: TestDb,
  now = new Date(),
): Promise<string> {
  const token = newToken();
  await db.insert(sessions).values({
    tokenHash: sha256(token),
    expiresAt: new Date(now.getTime() + 86_400_000),
  });
  return `nn_admin=${token}`;
}
