// The light content security policy (next.config.ts) must never block the
// shop's own pages. A blocked script or style only shows in the console, so
// every other test could still pass while a page is broken; this one fails
// on the first violation the browser reports.
import { expect, test } from "@playwright/test";

const PAGES = [
  "/",
  "/anledninger",
  "/anledning/bisaettelse",
  "/kurv",
  "/betaling",
  "/handelsbetingelser",
  "/privatlivspolitik",
  "/hjaelp",
  "/vaerksted/log-ind",
];

test("the pages keep to their own security policy", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (message) => {
    if (/Content Security Policy/i.test(message.text())) {
      violations.push(`${page.url()}: ${message.text()}`);
    }
  });
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      console.error(
        `Content Security Policy: ${event.violatedDirective} ${event.blockedURI}`,
      );
    });
  });

  for (const path of PAGES) {
    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.headers()["content-security-policy"]).toContain(
      "object-src 'none'",
    );
  }
  expect(violations).toEqual([]);
});
