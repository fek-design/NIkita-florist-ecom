// `npm run owner:create -w backend`: creates or replaces the owner account
// (one owner, spec back-office). Email and password are typed into prompts;
// the password is not echoed and never printed, and only its scrypt hash is
// stored. Run it once per database (local, then production with its URL).
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { getDb } from "../db/index.js";
import { knownDevices, owner, passkeys, sessions } from "../db/schema.js";
import { hashPassword } from "./secrets.js";

function ask(question: string, hidden = false): Promise<string> {
  let muted = false;
  const output = new Writable({
    write(chunk, _encoding, done) {
      if (!muted) process.stdout.write(chunk);
      done();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer.trim());
    });
    muted = hidden;
  });
}

const email = await ask("Ejerens login-e-mail: ");
// A real address needs a dot in the domain; locally "navn@localhost" is
// allowed too, since Mailpit catches every mail there anyway.
const local =
  process.env.NODE_ENV !== "production" && /^[^\s@]+@localhost$/.test(email);
if (!local && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Det ligner ikke en e-mail. Intet er ændret.");
  process.exit(1);
}
const password = await ask("Adgangskode (vises ikke): ", true);
const again = await ask("Gentag adgangskoden: ", true);
// NIST SP 800-63B's minimum when a second factor follows, as the email code
// does here (Felix, 30 Nov: 8 rather than 12).
if (password.length < 8) {
  console.error("Adgangskoden skal være mindst 8 tegn. Intet er ændret.");
  process.exit(1);
}
if (password !== again) {
  console.error("De to adgangskoder er forskellige. Intet er ændret.");
  process.exit(1);
}

const db = getDb();
const passwordHash = await hashPassword(password);
await db
  .insert(owner)
  .values({ id: 1, loginEmail: email, passwordHash })
  .onConflictDoUpdate({
    target: owner.id,
    set: { loginEmail: email, passwordHash, updatedAt: new Date() },
  });
// A new account or password starts clean: every device is signed out and
// every passkey removed; Face ID is added again with one tap after sign-in.
await db.delete(sessions);
await db.delete(passkeys);
await db.delete(knownDevices);
console.log(
  `Ejerkontoen er sat op for ${email}. Alle enheder er logget ud, og Face ID skal tilføjes igen.`,
);
process.exit(0);
