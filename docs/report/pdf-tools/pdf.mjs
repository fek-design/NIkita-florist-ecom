// Prints the HTML that build.py made to an A4 PDF with Playwright's Chromium
// (already installed for the e2e tests). Usage:
//   node docs/report/pdf-tools/pdf.mjs docs/report/pdf/2026-12-16-draft-v3.html
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(resolve("frontend/package.json"));
const { chromium } = require("@playwright/test");

const input = resolve(process.argv[2]);
const output = input.replace(/\.html$/, ".pdf");
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(input).href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: output, preferCSSPageSize: true, printBackground: true });
await browser.close();
console.log(output);
