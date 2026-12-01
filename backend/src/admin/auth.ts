// The owner's sign-in (spec back-office "Protected sign-in", DD-20, DD-41):
// a passkey ("Log ind med Face ID"), or her password plus a six-digit code
// to her login email. Sessions last 30 days on a device; only a hash of the
// cookie's token is stored. Every admin request after this goes through
// `requireOwner`.
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { and, desc, eq, gt, gte, isNull, lt, sql } from "drizzle-orm";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import type { Db } from "../catalog/queries.js";
import {
  authChallenges,
  knownDevices,
  loginCodes,
  owner,
  passkeys,
  sessions,
} from "../db/schema.js";
import type { Mailer } from "../email/order-emails.js";
import {
  newCode,
  newToken,
  sameHash,
  sha256,
  verifyPassword,
} from "./secrets.js";

export const COOKIE = "nn_admin";
const SESSION_DAYS = 30;
/** Long enough for a slow Hotmail delivery; NIST 800-63B allows at most 10. */
const CODE_MINUTES = 5;
const CODE_TRIES = 5;
/** Codes she may ask for in 15 minutes; enough for a typo, not a flood. */
const CODES_PER_WINDOW = 3;
/** Wrong passwords in 15 minutes before the password sign-in pauses for 15 minutes. */
const PASSWORD_TRIES = 5;
const PAUSE_MINUTES = 15;
/** A passkey confirmation counts as fresh for sensitive changes this long. */
export const FRESH_MINUTES = 10;

export type AuthOptions = {
  getDatabase: () => Db;
  mailer: Mailer | null;
  /** The shop's address, e.g. https://…; decides the passkeys' domain. */
  frontendUrl: string;
  now?: () => Date;
};

declare module "fastify" {
  interface FastifyRequest {
    /** Set by `requireOwner` for a signed-in owner. */
    adminSession?: { tokenHash: string; passkeyAt: Date | null };
  }
}

function cookieFrom(
  request: FastifyRequest,
  wanted: string = COOKIE,
): string | null {
  const header = request.headers.cookie ?? "";
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === wanted) return rest.join("=") || null;
  }
  return null;
}

export const DEVICE_COOKIE = "nn_device";
/** About as long as browsers keep a cookie (Chrome caps at 400 days). */
const DEVICE_DAYS = 400;

function deviceCookie(token: string, frontendUrl: string) {
  const secure = frontendUrl.startsWith("https://") ? "; Secure" : "";
  return `${DEVICE_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${DEVICE_DAYS * 86_400}${secure}`;
}

/** The known device behind this request's device cookie, if any. */
async function knownDevice(db: Db, request: FastifyRequest) {
  const token = cookieFrom(request, DEVICE_COOKIE);
  if (!token) return null;
  const [row] = await db
    .select()
    .from(knownDevices)
    .where(eq(knownDevices.tokenHash, sha256(token)));
  return row ?? null;
}

/** maxAge null: a cookie that ends when the browser closes ("Husk mig" off). */
function sessionCookie(
  token: string,
  frontendUrl: string,
  maxAge: number | null,
) {
  const secure = frontendUrl.startsWith("https://") ? "; Secure" : "";
  const age = maxAge === null ? "" : `; Max-Age=${maxAge}`;
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax${age}${secure}`;
}

/**
 * Admin requests that change something must carry the shop's own header:
 * a page on another site cannot add it without a cross-origin preflight,
 * which this backend never allows (protection against cross-site requests).
 */
export function fromOwnPage(request: FastifyRequest): boolean {
  if (request.method === "GET" || request.method === "HEAD") return true;
  return request.headers["x-nn-admin"] === "1";
}

/** Rejects a request without a valid owner session (401) or own header (403). */
export function requireOwner(options: AuthOptions) {
  const now = options.now ?? (() => new Date());
  return async (request: FastifyRequest, reply: FastifyReply) => {
    if (!fromOwnPage(request)) {
      return reply.code(403).send({ error: "missing header" });
    }
    const token = cookieFrom(request);
    if (!token) return reply.code(401).send({ error: "not signed in" });
    const db = options.getDatabase();
    const [session] = await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.tokenHash, sha256(token)),
          gt(sessions.expiresAt, now()),
        ),
      );
    if (!session) return reply.code(401).send({ error: "not signed in" });
    request.adminSession = {
      tokenHash: session.tokenHash,
      passkeyAt: session.passkeyAt,
    };
  };
}

/** True when the owner confirmed with her passkey in the last few minutes. */
export function passkeyIsFresh(request: FastifyRequest, now: Date): boolean {
  const at = request.adminSession?.passkeyAt;
  return !!at && now.getTime() - at.getTime() < FRESH_MINUTES * 60_000;
}

async function startSession(
  db: Db,
  request: FastifyRequest,
  reply: FastifyReply,
  options: AuthOptions,
  at: Date,
  viaPasskey: boolean,
  remember = true,
) {
  const token = newToken();
  await db.insert(sessions).values({
    tokenHash: sha256(token),
    createdAt: at,
    lastSeenAt: at,
    expiresAt: new Date(at.getTime() + SESSION_DAYS * 86_400_000),
    passkeyAt: viaPasskey ? at : null,
  });
  const cookies = [
    sessionCookie(
      token,
      options.frontendUrl,
      remember ? SESSION_DAYS * 86_400 : null,
    ),
  ];
  // A signed-in device becomes known (DD-48), or stays known.
  const device = await knownDevice(db, request);
  if (device) {
    await db
      .update(knownDevices)
      .set({ lastUsedAt: at, failedLogins: 0, failedSince: null })
      .where(eq(knownDevices.tokenHash, device.tokenHash));
  } else {
    const deviceToken = newToken();
    await db.insert(knownDevices).values({
      tokenHash: sha256(deviceToken),
      createdAt: at,
      lastUsedAt: at,
    });
    cookies.push(deviceCookie(deviceToken, options.frontendUrl));
  }
  reply.header("Set-Cookie", cookies);
}

export function signInCodeEmail(to: string, code: string) {
  return {
    to,
    subject: `Din kode til butikken: ${code}`,
    text: `Din kode er ${code}. Den virker i ${CODE_MINUTES} minutter og kun én gang.\n\nHar du ikke bedt om en kode, kan du se bort fra denne mail. Ingen kan logge ind uden både din adgangskode og koden.`,
    html: `<p>Din kode er <strong style="font-size:24px;letter-spacing:4px">${code}</strong></p><p>Den virker i ${CODE_MINUTES} minutter og kun én gang.</p><p>Har du ikke bedt om en kode, kan du se bort fra denne mail. Ingen kan logge ind uden både din adgangskode og koden.</p>`,
  };
}

/** Creates a code, stores its hash and mails it. False when sent too often. */
export async function sendCode(
  db: Db,
  options: AuthOptions,
  to: string,
  purpose: "sign_in" | "email_change",
  at: Date,
  newEmail: string | null = null,
): Promise<boolean> {
  const recent = await db
    .select({ id: loginCodes.id })
    .from(loginCodes)
    .where(
      and(
        eq(loginCodes.purpose, purpose),
        gte(loginCodes.createdAt, new Date(at.getTime() - 15 * 60_000)),
      ),
    );
  if (recent.length >= CODES_PER_WINDOW) return false;
  const code = newCode();
  await db.insert(loginCodes).values({
    purpose,
    codeHash: sha256(code),
    newEmail,
    expiresAt: new Date(at.getTime() + CODE_MINUTES * 60_000),
    createdAt: at,
  });
  if (options.mailer) {
    await options.mailer.send(signInCodeEmail(to, code));
  } else if (process.env.NODE_ENV !== "production") {
    // Without SMTP, locally only: the code goes to the server log.
    console.warn(`[dev] sign-in code for ${to}: ${code}`);
  }
  return true;
}

/**
 * Checks a code against the newest unused one of its purpose. A wrong code
 * counts a try; after five the code is spent. Returns the row when right.
 */
export async function useCode(
  db: Db,
  purpose: "sign_in" | "email_change",
  code: string,
  at: Date,
) {
  const [row] = await db
    .select()
    .from(loginCodes)
    .where(
      and(
        eq(loginCodes.purpose, purpose),
        isNull(loginCodes.usedAt),
        gt(loginCodes.expiresAt, at),
      ),
    )
    .orderBy(desc(loginCodes.createdAt))
    .limit(1);
  if (!row) return null;
  if (!/^[0-9]{6}$/.test(code) || !sameHash(row.codeHash, sha256(code))) {
    const attempts = row.attempts + 1;
    await db
      .update(loginCodes)
      .set({ attempts, usedAt: attempts >= CODE_TRIES ? at : null })
      .where(eq(loginCodes.id, row.id));
    return null;
  }
  await db
    .update(loginCodes)
    .set({ usedAt: at })
    .where(eq(loginCodes.id, row.id));
  return row;
}

function rp(frontendUrl: string) {
  const url = new URL(frontendUrl);
  return { rpID: url.hostname, origin: url.origin };
}

async function keepChallenge(
  db: Db,
  challenge: string,
  purpose: string,
  at: Date,
) {
  await db.delete(authChallenges).where(lt(authChallenges.expiresAt, at));
  await db.insert(authChallenges).values({
    challenge,
    purpose,
    expiresAt: new Date(at.getTime() + 5 * 60_000),
  });
}

/** The challenge the browser signed, if we issued it for this purpose. */
async function takeChallenge(
  db: Db,
  clientDataJSON: string,
  purpose: string,
  at: Date,
): Promise<string | null> {
  let challenge: string;
  try {
    challenge = JSON.parse(
      Buffer.from(clientDataJSON, "base64url").toString("utf8"),
    ).challenge;
  } catch {
    return null;
  }
  // A made-up answer may carry no challenge at all.
  if (typeof challenge !== "string" || challenge.length === 0) return null;
  const [row] = await db
    .delete(authChallenges)
    .where(
      and(
        eq(authChallenges.challenge, challenge),
        eq(authChallenges.purpose, purpose),
        gt(authChallenges.expiresAt, at),
      ),
    )
    .returning();
  return row?.challenge ?? null;
}

export function registerAuthRoutes(app: FastifyInstance, options: AuthOptions) {
  const now = options.now ?? (() => new Date());
  const db = () => options.getDatabase();
  const guard = requireOwner(options);
  const { rpID, origin } = rp(options.frontendUrl);

  // Password, then a code by email (DD-41).
  app.post<{ Body: { email: string; password: string } }>(
    "/vaerksted/auth/password",
    {
      schema: {
        body: {
          type: "object",
          required: ["email", "password"],
          additionalProperties: false,
          properties: {
            email: { type: "string", maxLength: 200 },
            password: { type: "string", maxLength: 200 },
          },
        },
      },
    },
    async (request, reply) => {
      if (!fromOwnPage(request))
        return reply.code(403).send({ error: "missing header" });
      const at = now();
      const [account] = await db().select().from(owner);
      // DD-48, OWASP "device cookies": a device she has signed in on before
      // counts its own wrong passwords and is never paused by others, so an
      // attack cannot keep her out. Every other device shares one count on
      // the account: five wrong in 15 minutes pause them all, refused before
      // the (slow) password check, so the pause tells nothing and costs the
      // server little. Face ID is never paused. The backend cannot count per
      // visitor address: behind the /api rewrite it sees the shop's server.
      const windowStart = new Date(at.getTime() - PAUSE_MINUTES * 60_000);
      let device = await knownDevice(db(), request);
      if (
        device?.failedSince &&
        device.failedSince > windowStart &&
        device.failedLogins >= PASSWORD_TRIES
      ) {
        device = null; // lost its standing; counts as unknown from now on
      }
      const inWindow = device
        ? !!device.failedSince && device.failedSince > windowStart
        : !!account?.failedSince && account.failedSince > windowStart;
      if (
        !device &&
        account &&
        inWindow &&
        account.failedLogins >= PASSWORD_TRIES
      ) {
        return reply.code(429).send({ error: "too many tries" });
      }
      const emailOk =
        !!account &&
        account.loginEmail.trim().toLowerCase() ===
          request.body.email.trim().toLowerCase();
      const passwordOk =
        emailOk &&
        (await verifyPassword(request.body.password, account!.passwordHash));
      if (!passwordOk) {
        if (device) {
          const tries = inWindow ? device.failedLogins + 1 : 1;
          if (tries >= PASSWORD_TRIES) {
            await db()
              .delete(knownDevices)
              .where(eq(knownDevices.tokenHash, device.tokenHash));
          } else {
            await db()
              .update(knownDevices)
              .set(
                inWindow
                  ? { failedLogins: tries }
                  : { failedLogins: 1, failedSince: at },
              )
              .where(eq(knownDevices.tokenHash, device.tokenHash));
          }
        } else if (account) {
          await db()
            .update(owner)
            .set(
              inWindow
                ? { failedLogins: sql`${owner.failedLogins} + 1` }
                : { failedLogins: 1, failedSince: at },
            )
            .where(eq(owner.id, account.id));
        }
        // The same answer for a wrong email and a wrong password, a little late.
        await new Promise((r) => setTimeout(r, 400));
        return reply.code(401).send({ error: "wrong email or password" });
      }
      if (device) {
        await db()
          .update(knownDevices)
          .set({ failedLogins: 0, failedSince: null })
          .where(eq(knownDevices.tokenHash, device.tokenHash));
      } else {
        await db()
          .update(owner)
          .set({ failedLogins: 0, failedSince: null })
          .where(eq(owner.id, account!.id));
      }
      const sent = await sendCode(
        db(),
        options,
        account!.loginEmail,
        "sign_in",
        at,
      );
      if (!sent) return reply.code(429).send({ error: "too many codes" });
      return reply.send({ codeSent: true });
    },
  );

  app.post<{ Body: { code: string; remember?: boolean } }>(
    "/vaerksted/auth/code",
    {
      schema: {
        body: {
          type: "object",
          required: ["code"],
          additionalProperties: false,
          properties: {
            code: { type: "string", maxLength: 12 },
            remember: { type: "boolean" },
          },
        },
      },
    },
    async (request, reply) => {
      if (!fromOwnPage(request))
        return reply.code(403).send({ error: "missing header" });
      const at = now();
      const row = await useCode(db(), "sign_in", request.body.code.trim(), at);
      if (!row) return reply.code(401).send({ error: "wrong or expired code" });
      await startSession(
        db(),
        request,
        reply,
        options,
        at,
        false,
        request.body.remember !== false,
      );
      return reply.send({ signedIn: true });
    },
  );

  // Passkey sign-in: any of her passkeys (discoverable credentials).
  app.post("/vaerksted/auth/passkey/options", async (request, reply) => {
    if (!fromOwnPage(request))
      return reply.code(403).send({ error: "missing header" });
    const opts = await generateAuthenticationOptions({
      rpID,
      userVerification: "required",
    });
    await keepChallenge(db(), opts.challenge, "sign_in", now());
    return reply.send(opts);
  });

  app.post<{
    Body: AuthenticationResponseJSON;
    Querystring: { remember?: string };
  }>("/vaerksted/auth/passkey/verify", async (request, reply) => {
    if (!fromOwnPage(request))
      return reply.code(403).send({ error: "missing header" });
    const at = now();
    const response = request.body;
    const challenge = await takeChallenge(
      db(),
      response?.response?.clientDataJSON ?? "",
      "sign_in",
      at,
    );
    const [key] = response?.id
      ? await db().select().from(passkeys).where(eq(passkeys.id, response.id))
      : [];
    if (!challenge || !key)
      return reply.code(401).send({ error: "unknown passkey" });
    try {
      const result = await verifyAuthenticationResponse({
        response,
        expectedChallenge: challenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
        requireUserVerification: true,
        credential: {
          id: key.id,
          publicKey: new Uint8Array(key.publicKey),
          counter: key.counter,
          transports: key.transports,
        },
      });
      if (!result.verified) throw new Error("not verified");
      await db()
        .update(passkeys)
        .set({
          counter: result.authenticationInfo.newCounter,
          lastUsedAt: at,
        })
        .where(eq(passkeys.id, key.id));
    } catch (error) {
      request.log.warn({ err: error }, "passkey sign-in refused");
      return reply.code(401).send({ error: "passkey not accepted" });
    }
    await startSession(
      db(),
      request,
      reply,
      options,
      at,
      true,
      request.query.remember !== "0",
    );
    return reply.send({ signedIn: true });
  });

  // Adding a passkey needs a session (after the first sign-in by code).
  app.post(
    "/vaerksted/auth/passkey/register/options",
    { preHandler: guard },
    async (_request, reply) => {
      const [account] = await db().select().from(owner);
      const existing = await db().select().from(passkeys);
      const opts = await generateRegistrationOptions({
        rpName: "Nikita Nielsen · butik",
        rpID,
        userName: account?.loginEmail ?? "ejer",
        attestationType: "none",
        excludeCredentials: existing.map((k) => ({
          id: k.id,
          transports: k.transports as never,
        })),
        authenticatorSelection: {
          residentKey: "required",
          userVerification: "required",
        },
      });
      await keepChallenge(db(), opts.challenge, "register", now());
      return reply.send(opts);
    },
  );

  app.post<{ Body: { response: RegistrationResponseJSON; name?: string } }>(
    "/vaerksted/auth/passkey/register/verify",
    { preHandler: guard },
    async (request, reply) => {
      const at = now();
      const response = request.body?.response;
      const challenge = await takeChallenge(
        db(),
        response?.response?.clientDataJSON ?? "",
        "register",
        at,
      );
      if (!challenge)
        return reply.code(400).send({ error: "unknown challenge" });
      try {
        const result = await verifyRegistrationResponse({
          response,
          expectedChallenge: challenge,
          expectedOrigin: origin,
          expectedRPID: rpID,
          requireUserVerification: true,
        });
        if (!result.verified) throw new Error("not verified");
        const credential = result.registrationInfo.credential;
        await db()
          .insert(passkeys)
          .values({
            id: credential.id,
            publicKey: Buffer.from(credential.publicKey),
            counter: credential.counter,
            transports: credential.transports ?? [],
            name: (request.body.name ?? "").slice(0, 60),
            createdAt: at,
          })
          .onConflictDoNothing();
      } catch (error) {
        request.log.warn({ err: error }, "passkey registration refused");
        return reply.code(400).send({ error: "passkey not accepted" });
      }
      return reply.send({ added: true });
    },
  );

  // Confirming with the passkey again, for sensitive changes (spec
  // shop-details: the login email is guarded).
  app.post(
    "/vaerksted/auth/passkey/confirm/options",
    { preHandler: guard },
    async (_request, reply) => {
      const keys = await db().select().from(passkeys);
      const opts = await generateAuthenticationOptions({
        rpID,
        userVerification: "required",
        allowCredentials: keys.map((k) => ({
          id: k.id,
          transports: k.transports as never,
        })),
      });
      await keepChallenge(db(), opts.challenge, "confirm", now());
      return reply.send(opts);
    },
  );

  app.post<{ Body: AuthenticationResponseJSON }>(
    "/vaerksted/auth/passkey/confirm/verify",
    { preHandler: guard },
    async (request, reply) => {
      const at = now();
      const response = request.body;
      const challenge = await takeChallenge(
        db(),
        response?.response?.clientDataJSON ?? "",
        "confirm",
        at,
      );
      const [key] = response?.id
        ? await db().select().from(passkeys).where(eq(passkeys.id, response.id))
        : [];
      if (!challenge || !key) {
        return reply.code(401).send({ error: "unknown passkey" });
      }
      try {
        const result = await verifyAuthenticationResponse({
          response,
          expectedChallenge: challenge,
          expectedOrigin: origin,
          expectedRPID: rpID,
          requireUserVerification: true,
          credential: {
            id: key.id,
            publicKey: new Uint8Array(key.publicKey),
            counter: key.counter,
            transports: key.transports,
          },
        });
        if (!result.verified) throw new Error("not verified");
        await db()
          .update(passkeys)
          .set({
            counter: result.authenticationInfo.newCounter,
            lastUsedAt: at,
          })
          .where(eq(passkeys.id, key.id));
      } catch (error) {
        request.log.warn({ err: error }, "passkey confirmation refused");
        return reply.code(401).send({ error: "passkey not accepted" });
      }
      await db()
        .update(sessions)
        .set({ passkeyAt: at })
        .where(eq(sessions.tokenHash, request.adminSession!.tokenHash));
      return reply.send({ confirmed: true });
    },
  );

  app.get(
    "/vaerksted/auth/me",
    { preHandler: guard },
    async (_request, reply) => {
      const [account] = await db()
        .select({ email: owner.loginEmail })
        .from(owner);
      const keys = await db().select({ id: passkeys.id }).from(passkeys);
      return reply
        .header("Cache-Control", "no-store")
        .send({ email: account?.email ?? "", passkeys: keys.length });
    },
  );

  app.post(
    "/vaerksted/auth/sign-out",
    { preHandler: guard },
    async (request, reply) => {
      await db()
        .delete(sessions)
        .where(eq(sessions.tokenHash, request.adminSession!.tokenHash));
      reply.header("Set-Cookie", sessionCookie("", options.frontendUrl, 0));
      return reply.send({ signedOut: true });
    },
  );
}
