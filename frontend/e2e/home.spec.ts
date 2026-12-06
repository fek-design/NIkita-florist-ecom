import { expect, test } from "@playwright/test";

test("home page loads in Danish with the intro as its heading", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "da");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Håndbundne buketter fra Nikitas værksted i Tuse.",
  );
});

test("Månedens buket comes first under the hero, then the shop sentence", async ({
  page,
}) => {
  // V0.4 frame S1 (Felix, 5 Dec): label, name, button, then the sentence,
  // in the source as on screen; the sentence stays the only h1.
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  const featured = page.locator("section", {
    has: page.getByText("Månedens buket", { exact: true }),
  });
  const text = (await featured.innerText()).replace(/\s+/g, " ");
  const label = text.indexOf("Månedens buket");
  const button = text.indexOf("Se fra");
  const sentence = text.indexOf("Håndbundne buketter");
  expect(label).toBeGreaterThanOrEqual(0);
  expect(button).toBeGreaterThan(label);
  expect(sentence).toBeGreaterThan(button);
});

test("Besøg Nikita gives address, phone and hours as rows", async ({
  page,
}) => {
  await page.goto("/");
  const visit = page.locator("#besoeg");
  await expect(visit.locator('a[href^="tel:"]')).toBeVisible();
  await expect(
    visit.locator('a[href^="https://www.google.com/maps/"]'),
  ).toBeVisible();
  await expect(visit.getByText(/^Åbent /)).toBeVisible();
  // The phone number is a row of its own, not repeated in the story text.
  await expect(visit.locator("p a[href^='tel:']")).toHaveCount(0);
});

test("fonts come only from the shop's own address", async ({ page }) => {
  const fonts: string[] = [];
  page.on("request", (r) => {
    if (r.resourceType() === "font") fonts.push(r.url());
  });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(fonts.length).toBeGreaterThan(0);
  for (const url of fonts) {
    expect(new URL(url).host).toBe(new URL(page.url()).host);
  }
});
