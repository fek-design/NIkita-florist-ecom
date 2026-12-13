import { defineConfig, devices } from "@playwright/test";

// 3000, the normal dev port: Next 16 allows one dev server per folder, so a
// local run reuses the one already running; CI starts its own.
const port = 3000;

export default defineConfig({
  testDir: "./e2e",
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "on-first-retry",
  },
  // Phone first (Design-Rationale P1). Tests tagged @shared-state change
  // what every page reads (an occasion sold out, the shop's settings), so
  // they run alone, after the rest: in parallel they made other tests fail
  // at random (CI, 13 Dec: the town search; locally: sold out left on).
  projects: [
    {
      name: "mobile",
      use: { ...devices["Pixel 7"] },
      grepInvert: /@shared-state/,
    },
    {
      name: "mobile-shared-state",
      use: { ...devices["Pixel 7"] },
      grep: /@shared-state/,
      dependencies: ["mobile"],
      fullyParallel: false,
    },
  ],
  webServer: [
    {
      command: "npm run dev --workspace backend",
      url: "http://localhost:4000/",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `npm run dev -- --port ${port}`,
      url: `http://localhost:${port}`,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
