// Sign-in routes (spec back-office "Protected sign-in", DD-41) over HTTP,
// against the test database, with a fake mailer that keeps the codes.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import { buildApp } from "../build-app.js";
import { connectTestDatabase } from "../test/test-database.js";
import { owner } from "../db/schema.js";
import type { Mail, Mailer } from "../email/order-emails.js";
import { hashPassword, verifyPassword } from "./secrets.js";

const { client, db } = connectTestDatabase();
afterAll(() => client.end());

let clock = new Date("2026-12-01T08:00:00Z");
const mails: Mail[] = [];
const mailer: Mailer = {
  async send(mail) {
    mails.push(mail);
  },
};
const app = buildApp({
  getDatabase: () => db,
  now: () => clock,
  pingDatabase: async () => 1,
  mailer,
  frontendUrl: "https://shop.test",
  getStripeIps: async () => null,
  paymentProvider: null,
});

const OWN = { "x-nn-admin": "1" };
const post = (
  url: string,
  payload: object,
  headers: Record<string, string> = OWN,
) => app.inject({ method: "POST", url, payload, headers });
const lastCode = () => mails.at(-1)!.subject.match(/[0-9]{6}/)![0];

beforeEach(async () => {
  clock = new Date("2026-12-01T08:00:00Z");
  mails.length = 0;
  await db.execute(
    sql`truncate owner, sessions, login_codes, passkeys, auth_challenges, known_devices`,
  );
  await db.insert(owner).values({
    loginEmail: "nikita@eksempel.dk",
    passwordHash: await hashPassword("rigtig-lang-kode"),
  });
});

async function signInByCode() {
  await post("/vaerksted/auth/password", {
    email: "Nikita@Eksempel.dk",
    password: "rigtig-lang-kode",
  });
  const res = await post("/vaerksted/auth/code", { code: lastCode() });
  return res;
}

describe("password and email code", () => {
  it("refuses a wrong password with the same answer as a wrong email", async () => {
    const wrongPassword = await post("/vaerksted/auth/password", {
      email: "nikita@eksempel.dk",
      password: "forkert",
    });
    const wrongEmail = await post("/vaerksted/auth/password", {
      email: "andre@eksempel.dk",
      password: "rigtig-lang-kode",
    });
    expect(wrongPassword.statusCode).toBe(401);
    expect(wrongEmail.json()).toEqual(wrongPassword.json());
    expect(mails).toHaveLength(0);
  });

  it("refuses a request from another page (no own header)", async () => {
    const res = await post(
      "/vaerksted/auth/password",
      { email: "nikita@eksempel.dk", password: "rigtig-lang-kode" },
      {},
    );
    expect(res.statusCode).toBe(403);
  });

  it("signs in with the emailed code and opens /admin/auth/me", async () => {
    const res = await signInByCode();
    expect(res.statusCode).toBe(200);
    expect(mails[0]!.to).toBe("nikita@eksempel.dk");
    const cookie = String(res.headers["set-cookie"]);
    expect(cookie).toMatch(/^nn_admin=[A-Za-z0-9_-]{40,};/);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("Secure");
    const me = await app.inject({
      method: "GET",
      url: "/vaerksted/auth/me",
      headers: { cookie: cookie.split(";")[0]! },
    });
    expect(me.json()).toEqual({ email: "nikita@eksempel.dk", passkeys: 0 });
  });

  it("spends a code after five wrong tries (spec: guessing the code)", async () => {
    await post("/vaerksted/auth/password", {
      email: "nikita@eksempel.dk",
      password: "rigtig-lang-kode",
    });
    const code = lastCode();
    const wrong = code === "000000" ? "111111" : "000000";
    for (let i = 0; i < 5; i++) {
      expect(
        (await post("/vaerksted/auth/code", { code: wrong })).statusCode,
      ).toBe(401);
    }
    expect((await post("/vaerksted/auth/code", { code })).statusCode).toBe(401);
  });

  it("refuses an expired code and a used one", async () => {
    await post("/vaerksted/auth/password", {
      email: "nikita@eksempel.dk",
      password: "rigtig-lang-kode",
    });
    const code = lastCode();
    clock = new Date(clock.getTime() + 6 * 60_000);
    expect((await post("/vaerksted/auth/code", { code })).statusCode).toBe(401);

    clock = new Date("2026-12-01T09:00:00Z");
    const ok = await signInByCode();
    expect(ok.statusCode).toBe(200);
    const used = mails.at(-1)!.subject.match(/[0-9]{6}/)![0];
    expect(
      (await post("/vaerksted/auth/code", { code: used })).statusCode,
    ).toBe(401);
  });

  it("sends at most three codes in fifteen minutes", async () => {
    const body = { email: "nikita@eksempel.dk", password: "rigtig-lang-kode" };
    for (let i = 0; i < 3; i++) {
      expect((await post("/vaerksted/auth/password", body)).statusCode).toBe(
        200,
      );
    }
    expect((await post("/vaerksted/auth/password", body)).statusCode).toBe(429);
  });
});

describe("wrong passwords", () => {
  const right = { email: "nikita@eksempel.dk", password: "rigtig-lang-kode" };
  const wrong = { email: "nikita@eksempel.dk", password: "forkert-kode-x" };

  it("pause the password sign-in after five in fifteen minutes, right password too", async () => {
    for (let i = 0; i < 5; i++) {
      expect((await post("/vaerksted/auth/password", wrong)).statusCode).toBe(
        401,
      );
    }
    const paused = await post("/vaerksted/auth/password", right);
    expect(paused.statusCode).toBe(429);
    expect(paused.json()).toEqual({ error: "too many tries" });

    clock = new Date(clock.getTime() + 16 * 60_000);
    expect((await post("/vaerksted/auth/password", right)).statusCode).toBe(
      200,
    );
  });

  it("count a wrong email too, and start over after a right sign-in", async () => {
    for (let i = 0; i < 4; i++) {
      await post("/vaerksted/auth/password", {
        email: "nogen@andet.dk",
        password: "x",
      });
    }
    expect((await post("/vaerksted/auth/password", right)).statusCode).toBe(
      200,
    );
    for (let i = 0; i < 4; i++) {
      await post("/vaerksted/auth/password", wrong);
    }
    expect((await post("/vaerksted/auth/password", right)).statusCode).toBe(
      200,
    );
  });
});

describe("known devices (DD-48)", () => {
  const right = { email: "nikita@eksempel.dk", password: "rigtig-lang-kode" };
  const wrong = { email: "nikita@eksempel.dk", password: "forkert-kode-x" };
  const deviceOf = (res: { headers: Record<string, unknown> }) =>
    String(
      [res.headers["set-cookie"]]
        .flat()
        .find((c) => String(c).startsWith("nn_device=")),
    ).split(";")[0]!;
  const withCookie = (cookie: string) => ({ ...OWN, cookie });

  it("a device she signed in on gets through while others are paused", async () => {
    const device = deviceOf(await signInByCode());
    expect(device).toMatch(/^nn_device=.{20,}/);
    for (let i = 0; i < 5; i++) await post("/vaerksted/auth/password", wrong);
    expect((await post("/vaerksted/auth/password", right)).statusCode).toBe(
      429,
    );
    const mine = await post(
      "/vaerksted/auth/password",
      right,
      withCookie(device),
    );
    expect(mine.statusCode).toBe(200);
  });

  it("a made-up device cookie counts as unknown", async () => {
    for (let i = 0; i < 5; i++) await post("/vaerksted/auth/password", wrong);
    const fake = await post(
      "/vaerksted/auth/password",
      right,
      withCookie("nn_device=gjettet-token-1234567890"),
    );
    expect(fake.statusCode).toBe(429);
  });

  it("five wrong passwords from the device itself take away its standing", async () => {
    const device = deviceOf(await signInByCode());
    for (let i = 0; i < 5; i++) {
      await post("/vaerksted/auth/password", wrong, withCookie(device));
    }
    // Now unknown: its five wrong ones did not count on the account, so the
    // next five do, and then it is paused like any other device.
    for (let i = 0; i < 5; i++) {
      await post("/vaerksted/auth/password", wrong, withCookie(device));
    }
    expect(
      (await post("/vaerksted/auth/password", right, withCookie(device)))
        .statusCode,
    ).toBe(429);
  });

  it("signing in again keeps the same device, no new cookie", async () => {
    const device = deviceOf(await signInByCode());
    clock = new Date(clock.getTime() + 16 * 60_000);
    await post("/vaerksted/auth/password", right, withCookie(device));
    const again = await post(
      "/vaerksted/auth/code",
      { code: lastCode() },
      withCookie(device),
    );
    expect(again.statusCode).toBe(200);
    expect(String(again.headers["set-cookie"])).not.toContain("nn_device=");
  });
});

describe("sessions", () => {
  it('ends with the browser when "Husk mig" is off', async () => {
    await post("/vaerksted/auth/password", {
      email: "nikita@eksempel.dk",
      password: "rigtig-lang-kode",
    });
    const res = await post("/vaerksted/auth/code", {
      code: lastCode(),
      remember: false,
    });
    const session = [res.headers["set-cookie"]]
      .flat()
      .find((c) => String(c).startsWith("nn_admin="));
    expect(session).not.toContain("Max-Age");
  });

  it("answers 401 without a session (spec: not signed in)", async () => {
    const res = await app.inject({ method: "GET", url: "/vaerksted/auth/me" });
    expect(res.statusCode).toBe(401);
  });

  it("ends the session on sign-out", async () => {
    const cookie = String((await signInByCode()).headers["set-cookie"]).split(
      ";",
    )[0]!;
    const out = await post("/vaerksted/auth/sign-out", {}, { ...OWN, cookie });
    expect(out.statusCode).toBe(200);
    const me = await app.inject({
      method: "GET",
      url: "/vaerksted/auth/me",
      headers: { cookie },
    });
    expect(me.statusCode).toBe(401);
  });

  it("expires after 30 days", async () => {
    const cookie = String((await signInByCode()).headers["set-cookie"]).split(
      ";",
    )[0]!;
    clock = new Date(clock.getTime() + 31 * 86_400_000);
    const me = await app.inject({
      method: "GET",
      url: "/vaerksted/auth/me",
      headers: { cookie },
    });
    expect(me.statusCode).toBe(401);
  });
});

describe("passkeys", () => {
  it("gives sign-in options with a challenge for the shop's domain", async () => {
    const res = await post("/vaerksted/auth/passkey/options", {});
    expect(res.json()).toMatchObject({
      rpId: "shop.test",
      userVerification: "required",
    });
    expect(res.json().challenge).toBeTruthy();
  });

  it("refuses a made-up passkey answer", async () => {
    const res = await post("/vaerksted/auth/passkey/verify", {
      id: "abc",
      rawId: "abc",
      type: "public-key",
      response: { clientDataJSON: "e30", authenticatorData: "", signature: "" },
      clientExtensionResults: {},
    });
    expect(res.statusCode).toBe(401);
  });

  it("only lets a signed-in owner add a passkey", async () => {
    const res = await post("/vaerksted/auth/passkey/register/options", {});
    expect(res.statusCode).toBe(401);
  });
});

describe("password hashing", () => {
  it("verifies the right password and refuses another", async () => {
    const stored = await hashPassword("en-lang-adgangskode");
    expect(await verifyPassword("en-lang-adgangskode", stored)).toBe(true);
    expect(await verifyPassword("en-anden", stored)).toBe(false);
    expect(stored).not.toContain("en-lang-adgangskode");
  });
});
