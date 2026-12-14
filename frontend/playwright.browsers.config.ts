import { devices } from "@playwright/test";
import base from "./playwright.config";

// The same suite in Safari's engine on an iPhone and in desktop Firefox
// (hardening, 10 Dec). Run before a release, not in CI: three engines would
// triple CI time, and the phone project already covers the flows there.
// `npx playwright install webkit firefox` once.
// E2E_BASE_URL points it at a production build (`next start -p 3100`),
// which is what customers get; the dev server compiles per browser and is
// slower to hydrate.
const config = {
  ...base,
  use: { ...base.use, baseURL: process.env.E2E_BASE_URL ?? base.use?.baseURL },
  projects: [
    { name: "iphone-webkit", use: { ...devices["iPhone 14"] } },
    { name: "desktop-firefox", use: { ...devices["Desktop Firefox"] } },
  ],
};

export default config;
