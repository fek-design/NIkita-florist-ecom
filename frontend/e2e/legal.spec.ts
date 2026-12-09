import { expect, test } from "@playwright/test";

// Change legal-and-help-pages: the two documents, the help page with its
// filter, the footer link and the sitemap.

test("the terms name the seller with CVR and jump to a section", async ({
  page,
}) => {
  await page.goto("/handelsbetingelser");
  await expect(
    page.getByRole("heading", { level: 1, name: "Handelsbetingelser" }),
  ).toBeVisible();
  await expect(page.getByText(/CVR-nr\. \d{8}/).first()).toBeVisible();
  await page.getByRole("link", { name: "Reklamation" }).click();
  await expect(page).toHaveURL(/#reklamation$/);
  const box = await page
    .getByRole("heading", { name: "Reklamation" })
    .boundingBox();
  // Below the 72 px sticky navbar, not under it.
  expect(box!.y).toBeGreaterThanOrEqual(72);
});

test("the privacy policy says there is nothing to accept", async ({ page }) => {
  await page.goto("/privatlivspolitik");
  await expect(
    page.getByText("Ingen sporing og ingen cookies at acceptere."),
  ).toBeVisible();
});

test("the help page narrows the questions as you type", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Hjælp" })
    .click();
  await expect(page).toHaveURL(/\/hjaelp$/);
  // Only the first "Mest spurgt" answer stands open (V0.4 frame S11).
  const top = page
    .getByRole("region", { name: "Mest spurgt" })
    .locator("details");
  await expect(top.nth(0)).toHaveAttribute("open", "");
  await expect(top.nth(1)).not.toHaveAttribute("open");
  const field = page.getByLabel("Søg i spørgsmålene");
  await field.fill("penge tilbage");
  // Matches stand open (S11b).
  await expect(page.locator("details:not([open])")).toHaveCount(0);
  await expect(page.locator("summary")).toHaveText([
    "Kan jeg fortryde mit køb?",
    "Der er noget galt med buketten",
    "Hvad hvis I ikke kan levere?",
  ]);
  await field.fill("gavekort");
  await expect(page.getByText("Ingen spørgsmål passer")).toBeVisible();
  await expect(
    page.getByRole("status").getByRole("link").first(),
  ).toHaveAttribute("href", /^tel:/);
});

test("the sitemap lists the help page and both documents", async ({
  request,
}) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/hjaelp", "/handelsbetingelser", "/privatlivspolitik"]) {
    expect(xml).toContain(`${path}</loc>`);
  }
});
