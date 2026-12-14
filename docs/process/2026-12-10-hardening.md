# Hardening, 10 Dec: limits, backups, secrets, access, and measured quality

Branch `chore/hardening`. The roadmap's week-5 list ("security headers, rate limits, webhook IP check enforced, backups, GDPR data map, Lighthouse, accessibility, SEO checks; every claim has a dated result"), done on one day because Felix asked for the whole remaining plan today. GDPR and SEO have their own notes.

## Goal

Every claim about safety and quality backed by a result with a date, and every gap either fixed or handed to the person who can close it.

## Inputs

- `ref/Roadmap.md` week 5 and the launch checklist; D-012 (backups), D-018 (webhook IP check), D-003 (Vercel functions).
- OWASP Top 10 (2021) as the checklist for the back office.
- Tools: Lighthouse 12 (phone, simulated slow 4G), axe-core 4 (WCAG 2.0–2.2 A/AA and best practice), gitleaks 8.30.1, actionlint, Playwright 1.5x with Chromium, WebKit and Firefox.

## What was done and found

### 1. Checkout rate limit

`POST /checkout` was the only public route that creates something costly: a held order that takes a slot of the day's capacity and a Stripe session. Sign-in already had limits in the database.

- **Built:** 20 starts per caller address per 10 minutes, counted in a new Postgres table `rate_limit_hits` (migration 0019). Over the limit: 429, which the checkout form already shows as "Betalingen kan ikke startes lige nu. Prøv igen om lidt, eller ring til os."
- **Why Postgres, not memory:** the backend runs as Vercel functions (D-003); each instance would count on its own. No new dependency.
- **Why 20:** a customer who corrects the form a few times uses 2–5. A script that fills the day's capacity (5 bouquets) needs only a handful of requests though, so the limit slows abuse rather than stopping it; the held orders expire on their own (expire-orders job).
- **Loopback is exempt.** The e2e suite starts about 8 checkouts per run from localhost, and three runs inside 10 minutes tripped the limit. On Vercel the client address is never loopback.
- **Uncertainty, said plainly:** the browser reaches the backend through the frontend's `/api` rewrite, and I could not confirm on Vercel which address the backend then sees in `x-forwarded-for`. If it turns out to be Vercel's own address, all customers share one counter: still 20 starts per 10 minutes for the whole shop, far above her real traffic, so the failure is harmless. The address is logged with each refusal, so one look at the preview logs settles it.

### 2. Webhook IP check: not switched (a change of mind)

I first switched the default to `enforce` in code. Then I checked the hand-over sheet: `STRIPE_WEBHOOK_SECRET` is not set on Vercel, so the webhook has never run in production and there are no logs to show that the address check makes no false alarms. Switching now would be D-018's rejected option c ("enforcing from day one"). Reverted; D-018 and the hand-over row now name the step: set the webhook up, pay once in test mode, read the logs, then `enforce`.

### 3. Nightly encrypted backup (D-012)

`.github/workflows/backup.yml`: 01:15 UTC, `pg_dump --format=custom` piped straight into `age` with the public key, uploaded as an artifact kept 14 days. Without its two secrets it warns and takes nothing, like the jobs workflow. A dump under 1 KB fails the run.

**Restore rehearsed** locally on 10 Dec: the same dump command against the Docker database, encrypted with a throwaway key, decrypted and restored into a new database. Row counts matched exactly (occasions 7, orders 142, order lines 143, photos 1, migrations 19). Steps in [docs/runbook.md](../runbook.md). Still to do: the same with a real production backup once Felix has added the secrets.

### 4. Secret scan

gitleaks over all 237 commits: one finding, a made-up order token in a test fixture (`backend/src/orders/routes.test.ts`). Reviewed, recorded in `.gitleaksignore`. The working tree's findings are all in git-ignored files (`backend/.env.local`, `.next/`). CI now runs the scan on every push, with the binary checked against the release's checksums (gitleaks' own action needs a paid licence for organisations).

### 5. Back-office access (OWASP A01)

A new test discovers every `/vaerksted` route at start-up and calls each one without a session. It found no open route, but it found something smaller: the guard ran after Fastify had validated the body, so a caller without a session got 400 with the schema's complaint, learning the shape of each request, and a photo upload was parsed before being refused. The guard now runs on `onRequest`, before anything is read. Every guarded route answers 401; the cross-site header check still answers 403 first.

Other OWASP points checked, no change needed: queries are parameterised (Drizzle); customer text in emails and slip pages is escaped and tested with a `<script>` payload; slip pages carry a CSP with no script source; photo uploads have a body limit; session cookies are HttpOnly, SameSite=Lax, Secure on https; sign-in and code requests are rate-limited.

### 6. Security headers (checked 10 Dec on a production build)

| | Frontend | Backend |
|---|---|---|
| Content-Security-Policy | yes (`default-src 'self'`, `frame-ancestors 'self'`, `object-src 'none'`) | yes (`default-src 'none'`) |
| HSTS | yes, two years (on Vercel only, see below) | via Vercel |
| X-Content-Type-Options | nosniff | nosniff |
| Referrer-Policy | strict-origin-when-cross-origin | no-referrer |
| Frame protection | X-Frame-Options SAMEORIGIN | frame-ancestors 'self' |
| Permissions-Policy | camera, microphone, geolocation, payment, usb off | — |

Known weakness, kept: `script-src 'unsafe-inline'`. Next.js inlines its bootstrap scripts; removing it needs a nonce per request, which turns every page dynamic and gives up the static shell (DD-26). Opinion: not worth it for a shop with no user-generated HTML in its pages.

**Fixed:** `upgrade-insecure-requests` and HSTS were sent by any production build, including one started locally on plain http. Safari applies the upgrade even to localhost, so every script and font failed there. They are now sent only on Vercel, which is always https.

### 7. Lighthouse, phone (10 Dec, production build, localhost)

| Page | Performance | Accessibility | Best practices | SEO | LCP | Layout shift |
|---|---|---|---|---|---|---|
| Home, before | 83 | 96 | 100 | 100 | 4.3 s | 0.000 |
| Home, after | 89 | 100 | 100 | 100 | 3.8 s | 0.000 |
| Occasion, before | 80 | 96 | 100 | 92 | 3.1 s | **0.267** |
| Occasion, after | 95 | 100 | 100 | 92 | 3.0 s | 0.000 |
| Cart, after | 95 | 100 | 100 | 66* | 2.9 s | 0.000 |
| Checkout, before | 88 | 96 | 100 | 66* | 2.8 s | **0.176** |
| Checkout, after | 96 | 100 | 100 | 66* | 2.8 s | 0.000 |

\* Cart and checkout are `noindex` on purpose; that is the whole deduction.

- **Layout shift** was the footer jumping as streamed content arrived. Fixed by letting the content fill the screen (DD-72, a visible change, so a proposal for Felix).
- **Accessibility 96 → 100:** the footer placeholders were Paper at 85 % opacity on Sand (4.17:1). Now full Paper.
- **Occasion SEO 92:** Lighthouse misses the description because Next.js streams metadata for dynamic pages. Search engines that run JavaScript or are on Next's bot list get it; AI crawlers do not. Handled in the SEO note.
- **Home LCP 3.8 s** is the hero photo under simulated slow 4G, and it is already preloaded. Locally the image is resized on first request; on Vercel it comes from the CDN. To re-measure on the preview before calling it a problem.

### 8. axe (10 Dec, production build)

11 pages × 2 widths (390 and 1280 px): the shop pages, legal pages, help, 404 and the back-office sign-in. One finding: the sign-in page had no `<main>` landmark (every other back-office page has one in its layout). Fixed. **0 violations** after.

### 9. Other browsers (10 Dec)

The e2e suite, run in Safari's engine on an iPhone 14 and in desktop Firefox (`npm run test:e2e:browsers`, against the production build). First run: 12 failures. Sorted honestly:

- **A real Safari bug.** Text typed into the postcode field after the page appeared but before React had hydrated was erased in WebKit (Chromium kept it). On an iPhone on slow 4G that window can be a second or more: the customer types 4300 and it vanishes. Fixed: the field picks up what was typed once, on arrival. It accounted for most of the failures, including all the checkout ones (they start by typing a postcode).
- **Test design, fixed in the tests:** the photo test measured position on screen, and the iPhone's shorter screen made Playwright scroll to the Lille button first; the wish test checked during the page change, while the cart, which shows the same line, was still in the page; a keyboard test pressed Enter while the dev server was still hydrating (1 in 8 runs, which is also the unexplained e2e failure seen earlier today).
- **My mistake:** running both browsers in parallel against one database let them flip the same "sold out" switch; one run left Tak sold out. Restored, and the browser run uses one worker.
- **Browser setting, skipped with the reason in the test:** Safari's Tab key moves between form fields only, unless "Press Tab to highlight each item" is on.

Final: WebKit and Firefox 59 passed, 3 skipped (payment without keys and the Safari Tab case); phone suite 30 passed, keyboard test 12 of 12 on repeat.

### 10. CI

New jobs: the secret scan, and the e2e suite on a phone viewport against a fresh Postgres with the seed. Payment and owner sign-in tests skip themselves without keys, as locally. Workflows checked with actionlint.

## How it was checked

All backend tests (262, real Postgres), frontend unit tests (59), lint, typecheck, format, `next build`, the e2e suite in three engines, Lighthouse and axe before and after each fix.

## Open

- Felix: GitHub secrets `BACKUP_DATABASE_URL` and `BACKUP_AGE_RECIPIENT` (key made with `age-keygen`, private half offline), then one real restore.
- Felix: Stripe webhook on Vercel, one test payment, read the logs, then `STRIPE_WEBHOOK_IP_CHECK=enforce`.
- Felix: one look at the preview logs for the address in a "checkout: rate limit" line, or at any checkout log, to confirm the client address arrives.
- Felix: DD-72, the footer on short pages.
- Lighthouse on the Vercel preview, for real network numbers.
- The VoiceOver check (carried over from storefront-polish).

## 13 Dec: e2e tests that change shared state run alone

CI failed on `fix/email-reply-to`: "a town finds the place" found no "4300 Holbæk" option, on both tries. Locally, the town test passed, but four runs with two workers (as in CI) made "sold out with one tap" fail instead, after an earlier run had left Tak sold out. Common cause: two tests change what every page reads (Tak sold out; the shop settings, saved whole by the "Eget beløb" switch test), while other tests run beside them. They are now tagged `@shared-state` and run in their own Playwright project after the rest (`dependencies`), and the sold-out test starts by putting Tak on sale if a stopped run left it sold out. Result: four full runs with two workers, 34 passed, 1 skipped (the sign-in with real owner credentials), each time. The town failure itself was not reproduced locally; the fix removes the one kind of interference that was, and CI will show whether it was the same.
