// OWASP A01 (broken access control), hardening 10 Dec: every back-office
// route refuses a caller without a session. The routes are discovered, not
// listed, so a route added later without the guard fails this test. The
// guard runs on onRequest, before the body is parsed or validated, so a
// caller without a session learns nothing about a request's shape (400).
import Fastify from "fastify";
import { afterAll, describe, expect, it } from "vitest";
import { registerRoutes } from "../build-app.js";
import { connectTestDatabase } from "../test/test-database.js";

const { client, db } = connectTestDatabase();
afterAll(() => client.end());

// The ways in: they must answer without a session.
const PUBLIC = new Set([
  "POST /vaerksted/auth/password",
  "POST /vaerksted/auth/code",
  "POST /vaerksted/auth/passkey/options",
  "POST /vaerksted/auth/passkey/verify",
  "GET /vaerksted/auth/me",
  "POST /vaerksted/auth/sign-out",
]);

const routes: { method: string; url: string }[] = [];
const app = Fastify();
app.addHook("onRoute", (route) => {
  for (const method of [route.method].flat()) {
    if (method !== "HEAD" && route.url.startsWith("/vaerksted")) {
      routes.push({ method, url: route.url });
    }
  }
});
registerRoutes(app, {
  getDatabase: () => db,
  pingDatabase: async () => 1,
  paymentProvider: null,
  mailer: null,
  getStripeIps: async () => null,
});
await app.ready();

describe("back-office access", () => {
  it("finds the back-office routes", () => {
    expect(routes.length).toBeGreaterThan(20);
  });

  const guarded = () =>
    routes.filter((r) => !PUBLIC.has(`${r.method} ${r.url}`));

  it("refuses every guarded route without a session", async () => {
    const open: string[] = [];
    for (const { method, url } of guarded()) {
      const path = url
        .replace(":id", "1")
        .replace(":date", "2026-12-10")
        .replace(":slot", "main");
      const res = await app.inject({
        method: method as "GET",
        url: path,
        // The shop's own header, so the cross-site check (403) passes and
        // the session check is what answers.
        headers: { "x-nn-admin": "1" },
        payload: method === "GET" || method === "DELETE" ? undefined : {},
      });
      if (res.statusCode !== 401)
        open.push(`${method} ${url} → ${res.statusCode}`);
    }
    expect(open).toEqual([]);
  });

  it("refuses a made-up session cookie", async () => {
    const res = await app.inject({
      url: "/vaerksted/days",
      cookies: { nn_admin: "a".repeat(43) },
    });
    expect(res.statusCode).toBe(401);
  });
});
