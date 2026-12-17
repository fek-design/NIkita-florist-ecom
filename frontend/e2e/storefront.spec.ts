// Spec storefront: the path from the front page to the cart on a phone,
// by touch and by keyboard. Runs against the seeded catalogue.
import { expect, test, type Page } from "@playwright/test";

const BASKET = "Kurv";

async function chooseDelivery(page: Page) {
  await page.getByLabel("Postnummer").fill("4300");
  await expect(page.getByText("Vi leverer til 4300 Holbæk")).toBeVisible();
  // The first quick choice that is a day: at the weekend "I dag" (and on
  // Saturday "I morgen") is not offered, and the first radio is then
  // "Anden dato", which opens the calendar instead of choosing a day.
  await page
    .getByRole("radiogroup", { name: "Dag" })
    .getByRole("radio")
    .filter({ hasNotText: "Anden dato" })
    .first()
    .or(page.getByRole("radio", { name: /Anden dato/ }))
    .first()
    .click();
  const calendar = page.getByRole("dialog", { name: "Vælg dag" });
  if (await calendar.isVisible()) {
    await calendar
      .locator("button[data-date]:not([aria-disabled])")
      .first()
      .click();
  }
}

test("front page to cart, kept after a reload", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: /Bisættelse/ })
    .first()
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Bisættelse",
  );

  const add = page.getByRole("button", { name: "Læg i kurven" });
  await expect(add).toBeDisabled();
  await chooseDelivery(page);
  await expect(
    page.getByText(/400 kr\. \+ levering 80 kr\. = 480 kr\./),
  ).toBeVisible();
  await add.click();
  await expect(page.getByText("Lagt i kurven")).toBeVisible();
  await page.getByRole("link", { name: "Gå til kurven" }).click();

  await expect(page).toHaveURL(/\/kurv$/);
  await page.reload();
  await expect(
    page.getByRole("link", { name: "Bisættelse · Mellem" }),
  ).toBeVisible();
  await expect(page.getByText("480 kr.").last()).toBeVisible();
  await expect(
    page.getByRole("link", { name: new RegExp(BASKET) }),
  ).toBeVisible();

  // The cart line leads back to its bouquet.
  await page.getByRole("link", { name: "Bisættelse · Mellem" }).click();
  await expect(page).toHaveURL(/\/anledning\/bisaettelse$/);
});

test("outside the delivery area offers pickup instead", async ({ page }) => {
  await page.goto("/anledning/bisaettelse");
  await page.getByLabel("Postnummer").fill("8000");
  await expect(page.getByText("Vi leverer ikke til 8000")).toBeVisible();
  await page.getByRole("button", { name: /Hent i butikken/ }).click();
  await expect(
    page.getByRole("radio", { name: /Afhent i butikken/ }),
  ).toHaveAttribute("aria-checked", "true");
});

test("keyboard only: occasion, size, delivery, day and cart, focus always visible", async ({
  page,
  browserName,
}) => {
  // Safari's Tab moves between form fields only, unless "Press Tab to
  // highlight each item" is turned on; WebKit in Playwright behaves the same.
  test.skip(browserName === "webkit", "Safari tabs to form fields only");
  // Wait until the page is idle: this test is about the keyboard, and an
  // Enter pressed while the dev server is still hydrating was sometimes
  // lost (1 in 8 runs, 10 Dec).
  await page.goto("/", { waitUntil: "networkidle" });
  // Tab until the first occasion card has focus, then open it.
  for (let i = 0; i < 30; i++) {
    await page.keyboard.press("Tab");
    const href = await page.evaluate(() =>
      document.activeElement?.getAttribute("href"),
    );
    if (href?.startsWith("/anledning/")) break;
  }
  await expectFocusRing(page);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/anledning\/[a-z-]+$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.getByRole("radio", { name: /Stor/ }).focus();
  await expectFocusRing(page);
  await page.keyboard.press("Enter");
  await expect(page.getByRole("radio", { name: /Stor/ })).toHaveAttribute(
    "aria-checked",
    "true",
  );

  await page.getByLabel("Postnummer").focus();
  await page.keyboard.type("4300");
  await expect(page.getByText("Vi leverer til 4300 Holbæk")).toBeVisible();
  // On to the first day button with Tab.
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press("Tab");
    const inDays = await page.evaluate(
      () => !!document.activeElement?.closest('[aria-label="Dag"]'),
    );
    if (inDays) break;
  }
  await expectFocusRing(page);
  await page.keyboard.press("Enter");
  // At the weekend the first day button is "Anden dato": the calendar opens
  // with focus on the first day that can be chosen, and Enter chooses it.
  const calendar = page.getByRole("dialog", { name: "Vælg dag" });
  if (await calendar.isVisible()) {
    await expectFocusRing(page);
    await page.keyboard.press("Enter");
    await expect(calendar).toBeHidden();
  }

  const add = page.getByRole("button", { name: "Læg i kurven" });
  await add.focus();
  await expectFocusRing(page);
  await page.keyboard.press("Enter");
  await expect(page.getByText("Lagt i kurven")).toBeVisible();
});

test("Anden dato opens a calendar that works by keyboard", async ({ page }) => {
  // V0.4 frame S4-kalender (Felix, 5 Dec), WAI-ARIA date picker pattern.
  await page.goto("/anledning/bisaettelse");
  await page.getByLabel("Postnummer").fill("4300");
  await expect(page.getByText("Vi leverer til 4300 Holbæk")).toBeVisible();
  const other = page.getByRole("radio", { name: /Anden dato/ });
  await other.focus();
  await page.keyboard.press("Enter");
  const calendar = page.getByRole("dialog", { name: "Vælg dag" });
  await expect(calendar).toBeVisible();
  await expect(calendar).toContainText(
    "Vi leverer mandag til lørdag. Overstregede dage kan ikke vælges.",
  );
  // Focus starts on an available day; Sundays are shown but cannot be chosen.
  const focused = calendar.locator("button[data-date]:focus");
  await expect(focused).not.toHaveAttribute("aria-disabled", "true");
  await expect(
    calendar
      .getByRole("button", { name: /^søndag .*kan ikke vælges$/ })
      .first(),
  ).toBeVisible();

  // A week on with the arrow key, into the next month with Page Down.
  const start = await focused.getAttribute("data-date");
  await page.keyboard.press("ArrowDown");
  const week = await calendar
    .locator("button[data-date]:focus")
    .getAttribute("data-date");
  expect(new Date(week!).getTime() - new Date(start!).getTime()).toBe(
    7 * 86_400_000,
  );
  await page.keyboard.press("PageDown");
  await page.keyboard.press("Enter");
  await expect(calendar).toBeHidden();
  await expect(other).toBeFocused();
  await expect(other).toHaveAttribute("aria-checked", "true");

  // Escape closes without choosing anything new.
  const chosen = await other.innerText();
  await page.keyboard.press("Enter");
  await expect(calendar).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(calendar).toBeHidden();
  await expect(other).toBeFocused();
  expect(await other.innerText()).toBe(chosen);
});

test("the size line shows only the size text", async ({ page }) => {
  // V0.4 frame S4 (Felix, 5 Dec): no tier name in front of the size.
  await page.goto("/anledning/bisaettelse");
  await expect(page.getByText(/^Mellem: /)).toHaveCount(0);
});

async function expectFocusRing(page: Page) {
  const shadow = await page.evaluate(
    () => getComputedStyle(document.activeElement as Element).boxShadow,
  );
  expect(shadow, "visible focus ring").not.toBe("none");
}

test("card and wishes stay folded away until asked for", async ({ page }) => {
  await page.goto("/anledning/bisaettelse");
  await expect(page.getByLabel(/Hilsen på kortet/)).toHaveCount(0);
  await expect(page.getByLabel("Ønsker til buketten")).toHaveCount(0);

  await chooseDelivery(page);
  await page.getByRole("button", { name: "+ Tilføj et kort (20 kr.)" }).click();
  await page.getByLabel(/Hilsen på kortet/).fill("Kh. familien");
  await expect(
    page.getByText(
      "Mellem 400 kr. + kort 20 kr. + levering 80 kr. = 500 kr. inkl. moms",
    ),
  ).toBeVisible();

  // Closing the card takes it, and its price, off the bouquet.
  await page.getByRole("button", { name: "Fjern kortet" }).click();
  await expect(page.getByText(/= 480 kr\. inkl\. moms/)).toBeVisible();

  await page.getByRole("button", { name: "+ Ønsker til buketten" }).click();
  await page.getByLabel("Ønsker til buketten").fill("Ingen liljer");
  await page.getByRole("button", { name: "Læg i kurven" }).click();
  await page.getByRole("link", { name: "Gå til kurven" }).click();
  await expect(page.getByText("Ønske: Ingen liljer")).toBeVisible();
});

test("a town finds the place, by touch and by keyboard", async ({ page }) => {
  await page.goto("/anledning/bisaettelse");
  const field = page.getByRole("combobox", { name: "Postnummer eller by" });

  await field.fill("Vipp");
  await page.getByRole("option", { name: "4390 Vipperød" }).click();
  await expect(page.getByText("Vi leverer til 4390 Vipperød")).toBeVisible();

  await field.fill("");
  await field.pressSequentially("hol");
  await expect(page.getByRole("option", { name: "4300 Holbæk" })).toBeVisible();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByText("Vi leverer til 4300 Holbæk")).toBeVisible();

  await field.fill("Aarhus");
  await expect(page.getByText("Vi leverer ikke til Aarhus")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Hent i butikken/ }),
  ).toBeVisible();
});

test("on a laptop the photo sits beside the choices and four cards share a row", async ({
  page,
}) => {
  // v0.5 (Felix, 6 Dec, DD-64): the classic product page from 1024 px.
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/anledning/bisaettelse");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // The photo column is the article's first box (after the product data).
  const photo = await page.locator("article > div").first().boundingBox();
  const heading = await page.getByRole("heading", { level: 1 }).boundingBox();
  expect(heading!.x).toBeGreaterThan(photo!.x + photo!.width);
  expect(photo!.height).toBeLessThan(900);

  await page.goto("/");
  const tops = await page
    .locator("#anledninger ~ ul > li")
    .evaluateAll((cards) => cards.map((c) => c.getBoundingClientRect().top));
  expect(tops).toHaveLength(4);
  expect(new Set(tops).size).toBe(1);
});

/** The original address behind a next/image source. */
async function photoUrl(frame: ReturnType<Page["locator"]>) {
  const src = (await frame.locator("img").getAttribute("src")) ?? "";
  return new URL(src, "http://x").searchParams.get("url") ?? src;
}

test("the photo follows the size without moving, and the cart keeps it", async ({
  page,
}) => {
  // Spec storefront: "The photo follows the chosen size" (photo-direction).
  // Data-agnostic: whatever photo the page shows for Lille (its own, Mellem's
  // or a stand-in), the frame keeps its place and the cart line shows it.
  await page.goto("/anledning/bisaettelse");
  const frame = page.locator("article [data-state]").first();
  await expect(frame).toHaveAttribute("data-state", "loaded");
  // Scroll first: on a shorter phone (iPhone 14) the click would scroll the
  // page to reach Lille, and the frame would "move" only on screen.
  const lilleRadio = page.getByRole("radio", { name: /Lille/ });
  await lilleRadio.scrollIntoViewIfNeeded();
  const before = await frame.boundingBox();

  await lilleRadio.click();
  await expect(frame).toHaveAttribute("data-state", "loaded");
  expect(await frame.boundingBox()).toEqual(before);
  const lille = await photoUrl(frame);

  await chooseDelivery(page);
  await page.getByRole("button", { name: "Læg i kurven" }).click();
  await page.getByRole("link", { name: "Gå til kurven" }).click();
  const line = page.locator("li", {
    has: page.getByRole("link", { name: "Bisættelse · Lille" }),
  });
  expect(await photoUrl(line.locator("[data-state]"))).toBe(lille);
});

test("Eget beløb: from Lille, starts at Mellem, and reaches the cart", async ({
  page,
}) => {
  // Change custom-amount. Bisættelse in the seed: Lille 300, Mellem 400 kr.
  await page.goto("/anledning/bisaettelse");
  await chooseDelivery(page);
  await page.getByRole("radio", { name: /Eget beløb/ }).click();
  const amount = page.getByLabel("Beløb", { exact: true });
  await expect(amount).toHaveValue("400");

  await amount.fill("250");
  await amount.blur();
  await expect(
    page.getByText("Skriv et helt beløb fra 300 kr. til 5.000 kr."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Læg i kurven" }),
  ).toBeDisabled();
  // With the day and place chosen, the hint names the amount, not nothing.
  await expect(
    page.getByText("Vælg først et beløb fra 300 kr. til 5.000 kr."),
  ).toBeVisible();

  await amount.fill("425");
  await expect(
    page.getByText("Eget beløb 425 kr. + levering 80 kr. = 505 kr. inkl. moms"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Læg i kurven" }).click();
  await page.getByRole("link", { name: "Gå til kurven" }).click();
  await expect(
    page.getByRole("link", { name: "Bisættelse · Eget beløb" }),
  ).toBeVisible();
  await expect(page.getByText("505 kr.").first()).toBeVisible();
});

test("the photo says which size and price it shows", async ({ page }) => {
  // Bisættelse in the seed: Lille 300, Mellem 400 kr.; no own photos, so
  // the stand-in stands for Mellem whatever is chosen.
  await page.goto("/anledning/bisaettelse");
  await expect(page.getByText("Billedet viser Mellem · 400 kr.")).toBeVisible();
  await page.getByRole("radio", { name: /Eget beløb/ }).click();
  await expect(page.getByText("Billedet viser Mellem · 400 kr.")).toBeVisible();
});
