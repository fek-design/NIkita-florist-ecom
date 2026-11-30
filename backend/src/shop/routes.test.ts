// Her details over HTTP (spec shop-details, DD-44), against the test
// database, with a fake mailer.
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { sql } from "drizzle-orm";
import { buildApp } from "../build-app.js";
import { connectTestDatabase } from "../test/test-database.js";
import { owner, sessions, shopDetails } from "../db/schema.js";
import type { Mail, Mailer } from "../email/order-emails.js";
import { hashPassword } from "../admin/secrets.js";

const { client, db } = connectTestDatabase();
afterAll(() => client.end());

const clock = new Date("2026-12-01T08:00:00Z");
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

const details = {
  name: "Nikita Nielsen",
  street: "Tuse Byvej 94",
  postcode: "4300",
  town: "Tuse",
  phone: "+45 28 25 74 13",
  email: "nikita@eksempel.dk",
  cvr: null,
  facebookUrl: null,
  ordersEmail: "nikita@eksempel.dk",
};

let cookie = "";
beforeEach(async () => {
  mails.length = 0;
  await db.execute(
    sql`truncate owner, sessions, login_codes, passkeys, shop_details`,
  );
  await db.insert(shopDetails).values({ id: 1, ...details });
  await db.insert(owner).values({
    loginEmail: "login@eksempel.dk",
    passwordHash: await hashPassword("rigtig-kode"),
  });
  await app.inject({
    method: "POST",
    url: "/vaerksted/auth/password",
    headers: OWN,
    payload: { email: "login@eksempel.dk", password: "rigtig-kode" },
  });
  const code = mails.at(-1)!.subject.match(/[0-9]{6}/)![0];
  const res = await app.inject({
    method: "POST",
    url: "/vaerksted/auth/code",
    headers: OWN,
    payload: { code },
  });
  cookie = String(res.headers["set-cookie"]).split(";")[0]!;
  mails.length = 0;
});

const put = (
  body: object,
  headers: Record<string, string> = { ...OWN, cookie },
) =>
  app.inject({ method: "PUT", url: "/vaerksted/shop", payload: body, headers });

describe("shop details", () => {
  it("publishes the details without where slips go", async () => {
    const res = await app.inject({ method: "GET", url: "/shop" });
    expect(res.json()).toMatchObject({
      phone: "+45 28 25 74 13",
      town: "Tuse",
    });
    expect(res.json()).not.toHaveProperty("ordersEmail");
  });

  it("only lets a signed-in owner change them", async () => {
    expect((await put(details, OWN)).statusCode).toBe(401);
  });

  it("saves a new phone number, shows it publicly and announces it (spec scenarios)", async () => {
    const res = await put({ ...details, phone: "+45 11 22 33 44" });
    expect(res.json().changed).toEqual(["phone"]);
    const shown = await app.inject({ method: "GET", url: "/shop" });
    expect(shown.json().phone).toBe("+45 11 22 33 44");
    expect(mails).toHaveLength(1);
    expect(mails[0]).toMatchObject({
      to: "login@eksempel.dk",
      subject: "Dine butiksoplysninger er ændret",
    });
    expect(mails[0]!.text).toContain(
      "Telefon: +45 28 25 74 13 → +45 11 22 33 44",
    );
  });

  it("sends nothing when nothing changed", async () => {
    await put(details);
    expect(mails).toHaveLength(0);
  });

  it("refuses a CVR that is not eight digits and a non-Facebook link", async () => {
    expect((await put({ ...details, cvr: "1234" })).statusCode).toBe(400);
    expect(
      (await put({ ...details, facebookUrl: "https://evil.test/x" }))
        .statusCode,
    ).toBe(400);
  });
});

describe("changing the login email", () => {
  const start = (newEmail: string) =>
    app.inject({
      method: "POST",
      url: "/vaerksted/login-email/start",
      headers: { ...OWN, cookie },
      payload: { newEmail },
    });

  it("needs a fresh passkey confirmation (spec: the login email is guarded)", async () => {
    expect((await start("ny@eksempel.dk")).statusCode).toBe(403);
    expect(mails).toHaveLength(0);
  });

  it("changes only after the code sent to the new address, and tells the old one", async () => {
    // As after "Bekræft med Face ID" (covered in the browser check).
    await db.update(sessions).set({ passkeyAt: clock });
    expect((await start("ny@eksempel.dk")).statusCode).toBe(200);
    expect(mails[0]!.to).toBe("ny@eksempel.dk");
    const code = mails[0]!.subject.match(/[0-9]{6}/)![0];

    const [before] = await db.select().from(owner);
    expect(before!.loginEmail).toBe("login@eksempel.dk");

    const res = await app.inject({
      method: "POST",
      url: "/vaerksted/login-email/confirm",
      headers: { ...OWN, cookie },
      payload: { code },
    });
    expect(res.json()).toEqual({ loginEmail: "ny@eksempel.dk" });
    expect(mails[1]).toMatchObject({
      to: "login@eksempel.dk",
      subject: "Din login-e-mail til butikken er ændret",
    });
  });
});
