// Spec back-office on a phone (owner-back-office task 11.1): sign-in by
// password and the emailed code, I dag, a phone order, and sold out reaching
// the shop. Runs against the local database and Mailpit (docker compose).
//
// The sign-in test needs the owner's own login: set E2E_OWNER_EMAIL and
// E2E_OWNER_PASSWORD (in the shell or backend/.env.local) to the account made
// with `npm run owner:create -w backend`; without them it is skipped. The
// other tests start from a session written to the local database, as the
// backend's route tests do, so they run without the password.
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import postgres from "postgres";
import { expect, test, type BrowserContext } from "@playwright/test";

function backendEnv(): Record<string, string> {
  const file = resolve(__dirname, "../../backend/.env.local");
  if (!existsSync(file)) return {};
  return Object.fromEntries(
    readFileSync(file, "utf8")
      .split("\n")
      .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
      .map((l) => [
        l.slice(0, l.indexOf("=")).trim(),
        l.slice(l.indexOf("=") + 1).trim(),
      ]),
  );
}
const env = { ...backendEnv(), ...process.env };
const MAILPIT = env.E2E_MAILPIT_URL ?? "http://localhost:8025";

/** A one-hour back-office session for this test's browser. */
async function signedIn(context: BrowserContext, baseURL: string) {
  const sql = postgres(
    env.DATABASE_URL ?? "postgres://florist:florist@localhost:5432/florist",
  );
  const token = randomBytes(32).toString("hex");
  try {
    await sql`insert into sessions (token_hash, expires_at)
      values (${createHash("sha256").update(token).digest("hex")}, now() + interval '1 hour')`;
  } finally {
    await sql.end();
  }
  await context.addCookies([
    { name: "nn_admin", value: token, url: baseURL, httpOnly: true },
  ]);
}

/** The newest 6-digit code Mailpit received for `to` after `since`. */
async function codeFromMailpit(to: string, since: number): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const list = (await (
      await fetch(
        `${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}&limit=5`,
      )
    ).json()) as { messages: { ID: string; Created: string }[] };
    const fresh = list.messages.find((m) => Date.parse(m.Created) >= since);
    if (fresh) {
      const message = (await (
        await fetch(`${MAILPIT}/api/v1/message/${fresh.ID}`)
      ).json()) as { Text: string };
      const code = /\b(\d{6})\b/.exec(message.Text)?.[1];
      if (code) return code;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("no code arrived in Mailpit");
}

test("sign-in with password and the code from the email", async ({ page }) => {
  const email = env.E2E_OWNER_EMAIL;
  const password = env.E2E_OWNER_PASSWORD;
  test.skip(
    !email || !password,
    "set E2E_OWNER_EMAIL and E2E_OWNER_PASSWORD to the local owner",
  );
  await page.goto("/vaerksted/log-ind");
  await page.getByLabel("E-mail").fill(email!);
  await page.getByLabel("Adgangskode").fill(password!);
  const since = Date.now() - 1000;
  await page.getByRole("button", { name: "Log ind med adgangskode" }).click();
  await expect(
    page.getByRole("heading", { name: "Indtast koden" }),
  ).toBeVisible();
  await page
    .getByLabel("Koden fra mailen")
    .fill(await codeFromMailpit(email!, since));
  await page.getByRole("button", { name: "Bekræft" }).click();
  await expect(
    page.getByRole("heading", { name: "I dag", level: 1 }),
  ).toBeVisible();
});

test("without a session the back office asks for sign-in", async ({ page }) => {
  await page.goto("/vaerksted");
  await expect(page).toHaveURL(/\/vaerksted\/log-ind/);
  await expect(page.getByRole("heading", { name: "Log ind" })).toBeVisible();
});

test.describe("signed in", () => {
  test.beforeEach(async ({ context, baseURL }) => {
    await signedIn(context, baseURL!);
  });

  test("I dag shows the days and the till", async ({ page }) => {
    await page.goto("/vaerksted");
    await expect(
      page.getByRole("heading", { name: "I dag", level: 1 }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: /Ny ordre/ })).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Værkstedet" }),
    ).toBeVisible();
  });

  test("a phone order opens as unpaid with its slot", async ({ page }) => {
    // A weekday some weeks ahead, so repeated runs do not fill tomorrow.
    const day = new Date();
    day.setDate(day.getDate() + 14 + Math.floor(Math.random() * 30));
    if (day.getDay() === 0) day.setDate(day.getDate() + 1);
    const date = day.toISOString().slice(0, 10);

    // The slip prints through a same-origin iframe; the security policy
    // (frame-src and frame-ancestors 'self') must let it through.
    const violations: string[] = [];
    page.on("console", (message) => {
      if (/Content Security Policy/i.test(message.text())) {
        violations.push(message.text());
      }
    });

    await page.goto("/vaerksted/ny-ordre");
    await page.locator("label", { hasText: "Fødselsdag" }).click();
    await page.locator("label", { hasText: "Mellem" }).click();
    await page.getByRole("button", { name: "Videre" }).click();
    await page.locator("label", { hasText: "Anden dato" }).click();
    await page.getByLabel("Dato for afhentning").fill(date);
    const free = page
      .locator("label:has(input[name=slot]:not(:disabled))")
      .first();
    await free.click();
    await page.locator("#kunde-navn").fill("Test Testesen");
    await page.locator("#kunde-telefon").fill("40 50 60 70");
    await page.getByRole("button", { name: "Opret og print seddel" }).click();
    await expect(page).toHaveURL(/\/vaerksted\/ordre\/\d+/);
    await expect(page.getByText("Ikke betalt")).toBeVisible();
    await expect(page.getByText("Test Testesen")).toBeVisible();

    // The print fallback loads the slip in a hidden frame, as the button does.
    const id = /\/ordre\/(\d+)/.exec(page.url())![1];
    await page.evaluate((src) => {
      const frame = document.createElement("iframe");
      frame.name = "slip";
      frame.src = src;
      document.body.appendChild(frame);
    }, `/api/vaerksted/orders/${id}/slip`);
    await expect(
      page.frameLocator("iframe[name=slip]").getByText("Test Testesen"),
    ).toBeVisible();
    expect(violations).toEqual([]);
  });

  test("the till sells an Eget beløb from Lille, starting at Mellem", async ({
    page,
  }) => {
    // Change custom-amount.
    await page.goto("/vaerksted/ny-ordre");
    await page.locator("label", { hasText: "I butikken nu" }).click();
    await page.locator("label", { hasText: "Fødselsdag" }).click();
    await page.locator("label", { hasText: "Eget beløb" }).click();
    const amount = page.getByLabel("Beløb i kroner");
    await expect(amount).not.toHaveValue("");

    await amount.fill("1");
    await amount.blur();
    await expect(page.getByText(/Skriv et helt beløb fra/)).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Registrér salg/ }),
    ).toBeDisabled();

    await amount.fill("425");
    await page
      .getByRole("button", { name: "Registrér salg · 425 kr." })
      .click();
    await expect(
      page.getByText("Salg registreret: Fødselsdag, eget beløb · 425 kr."),
    ).toBeVisible();
  });

  test(
    "Eget beløb can be switched off for the webshop",
    {
      tag: "@shared-state",
    },
    async ({ page }) => {
      const toggle = async (on: boolean) => {
        await page.goto("/vaerksted/levering");
        const sw = page.getByRole("switch", { name: "Eget beløb i shoppen" });
        if ((await sw.getAttribute("aria-checked")) !== String(on)) {
          await sw.click();
        }
        await page.getByRole("button", { name: "Gem" }).click();
        await expect(page.getByText(/^Gemt/)).toBeVisible();
      };
      try {
        await toggle(false);
        await page.goto("/anledning/bisaettelse");
        await expect(page.getByRole("radio", { name: /Mellem/ })).toBeVisible();
        await expect(
          page.getByRole("radio", { name: /Eget beløb/ }),
        ).toHaveCount(0);
      } finally {
        await toggle(true);
      }
      await page.goto("/anledning/bisaettelse");
      await expect(
        page.getByRole("radio", { name: /Eget beløb/ }),
      ).toBeVisible();
    },
  );

  test(
    "a new occasion shows in the list at once, and a duplicate can be deleted",
    {
      tag: "@shared-state",
    },
    async ({ page }) => {
      // Fix 16 Dec: the list kept its old rows until a manual reload, and
      // there was no way to delete an occasion made twice by mistake.
      const name = `Testbuket ${Date.now()}`;
      await page.goto("/vaerksted/anledninger");
      await page.getByRole("link", { name: "+ Ny anledning" }).click();
      await page.getByLabel("Navn").fill(name);
      for (const [tier, price] of [
        ["Lille", "300"],
        ["Mellem", "400"],
        ["Stor", "500"],
      ]) {
        await page
          .getByRole("textbox", { name: `${tier} kr.`, exact: true })
          .fill(price!);
      }
      await page.getByRole("button", { name: "Gem" }).click();
      await expect(
        page.getByRole("heading", { name: `Ret: ${name}` }),
      ).toBeVisible();

      const list = page.getByRole("heading", { name: "Anledninger", level: 1 });
      const row = page.getByRole("link", { name: new RegExp(name) });
      // The browser's back button, straight after saving.
      await page.goBack();
      await expect(list).toBeVisible();
      await expect(row).toBeVisible();
      // And the page's own link back.
      await page.goForward();
      await expect(
        page.getByRole("heading", { name: `Ret: ${name}` }),
      ).toBeVisible();
      await page.getByRole("link", { name: "‹ Anledninger" }).click();
      await expect(list).toBeVisible();
      await expect(row).toBeVisible();

      await row.click();
      page.once("dialog", (dialog) => dialog.accept());
      await page.getByRole("button", { name: "Slet anledning" }).click();
      await expect(list).toBeVisible();
      await expect(row).toHaveCount(0);
    },
  );

  test(
    "sold out with one tap reaches the occasion page",
    {
      tag: "@shared-state",
    },
    async ({ page }) => {
      await page.goto("/vaerksted/anledninger");
      const toggle = page.getByRole("switch", { name: "Tak udsolgt" });
      // A run stopped halfway can leave Tak sold out: start from "on sale".
      if ((await toggle.getAttribute("aria-checked")) === "true") {
        await toggle.click();
      }
      await expect(toggle).toHaveAttribute("aria-checked", "false");
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-checked", "true");
      try {
        await expect(async () => {
          await page.goto("/anledning/tak");
          await expect(
            page.getByText("Udsolgt lige nu", { exact: true }),
          ).toBeVisible({
            timeout: 1000,
          });
        }).toPass({ timeout: 10_000 });
      } finally {
        // Put it back for the next run and for the other tests.
        await page.goto("/vaerksted/anledninger");
        await page.getByRole("switch", { name: "Tak udsolgt" }).click();
        await expect(
          page.getByRole("switch", { name: "Tak udsolgt" }),
        ).toHaveAttribute("aria-checked", "false");
      }
    },
  );
});
