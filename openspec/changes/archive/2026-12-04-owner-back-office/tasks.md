# Tasks

## 0. Records

- [x] 0.1 Log the explore's decisions in `docs/design-decisions.md` (DD-20 changed to the email code; CloudPRNT and the morning print; limits by kind, provisional; shop details; photos in the database); add the WebAuthn dependency rows to `docs/decisions.md`; verify each entry names what was turned down — *30 Nov: DD-41 to DD-45; DD-16 and DD-20 point to them; dependency rows for `@simplewebauthn/server` and `/browser`*

## 1. Data

- [x] 1.1 Migrations: `owner`, `passkeys`, `login_codes`, `sessions`; `shop_details` seeded from today's constants; `photo_files`; `print_jobs`; `shop_settings.funeral_capacity` (10) and `featured_occasion_id`; `occasions.is_funeral` (Bisættelse true); verify on the local database and in the test database — *30 Nov: migration 0010 (owner, passkeys, login codes, challenges, sessions, shop details seeded from the constants, photo files, print jobs, funeral limit 10, featured occasion, `is_funeral`, payment state `unpaid` for phone orders); applied locally, 165 tests pass*

## 2. Sign-in

- [x] 2.1 `npm run owner:create -w backend` with hidden prompts; password hashing with `scrypt`; verify the hash and that no secret is printed — *30 Nov: `npm run owner:create -w backend`, hidden password prompt, at least 8 characters (NIST minimum with a second factor; Felix lowered it from 12), scrypt hash; a new password signs every device out. A hashing test shows the password never appears in the stored value*
- [x] 2.2 Password + email code, sessions (30 days, cookie through `/api`), sign-out, attempt limits; verify with route tests (wrong code five times, expired code, reused code, no session → 401) — *30 Nov: 13 route tests: same answer for wrong email and wrong password; own header required; code by email signs in with an HttpOnly, Secure cookie; five wrong tries spend the code; expired and reused codes refused; three codes per 15 minutes; 401 without a session; sign-out; 30-day expiry. Found by the tests: a made-up passkey answer without a challenge crashed the route (500); now refused (401)*
- [x] 2.3 Passkey registration and sign-in with `@simplewebauthn`; verify registration and sign-in in route tests with a test authenticator, and once in a real browser — *30 Nov: verified in a real browser (Chromium with a virtual authenticator): sign-in by code, "Tilføj Face ID", sign out, sign in with Face ID to "I dag"; route tests cover the options and refuse a made-up answer. Found: the success message vanished at once because the page refreshed away the panel; the panel now stays with the confirmation*
- [x] 2.4 `/vaerksted/log-ind` (B1) and the session guard for every `/vaerksted` page; `noindex`, `robots.txt` disallow; verify at 390 px and by keyboard — *30 Nov: B1 and B1b built from the frame with DD-41's wording ("kode på mail", her email masked); the six code boxes are one invisible field with six display boxes (two CSS-only attempts drifted and scrolled in the browser check); shop pages moved into a `(shop)` route group so the back office has no shop header; `/vaerksted` noindex and in robots.txt; checked at 390 px, no horizontal scroll; 15 shop phone tests still pass after the move. "Glemt adgangskoden?" from the frame left out and raised with Felix (no reset flow in the spec)*

## 3. Shop details

- [x] 3.1 `GET /shop`, `PUT /admin/shop` with the change email; the login-email change with a fresh passkey and a code to the new address; verify with route tests — *30 Nov: `GET /shop` (no "orders go to"), `GET/PUT /vaerksted/shop` with the change email, login-email change behind a fresh passkey (`/vaerksted/auth/passkey/confirm`) and a code to the new address, notice to the old; emails read the details and slips go to "orders go to"; `OWNER_EMAIL` retired; 8 route and email tests*
- [x] 3.2 Storefront and emails read the details (footer, Besøg Nikita, order pages, emails); remove the constants; verify that a changed phone number appears everywhere without a deploy — *30 Nov: footer, front page, occasion page, order page and error page read her details (server fetch with a `shop` cache tag, passed to client components as props); the constants are gone. Saving in the back office clears the tags and marks the shop's pages for a fresh render (`/vaerksted/opdater`), because the tag alone left the front page one visit behind. Checked: a changed phone shows on the front page on the first visit after saving*
- [x] 3.3 "Butiksoplysninger" screen; verify at 390 px — *30 Nov: "Butiksoplysninger" (Polaris settings form: grouped fields, one save) with the login-email change (new address, Face ID, code to the new address); reached through a fourth tab "Mere" (DD-46, a proposal for Felix). Checked at 390 px: save, notice mail to the login address, shop updated at once*

## 4. I dag and the order

- [x] 4.1 `GET /vaerksted/days` (today, tomorrow, the next days with counts against the limits) and `GET /vaerksted/orders/:id` (plus the slip as HTML, one or the whole day); verify the sort and the counts in route tests
- [x] 4.2 "I dag" (B2) and the order detail (B3) without status buttons; "Print seddel" and "Print dagens sedler" through the print queue, or the device's print dialog without a printer; verify at 390 px

## 5. Printing

- [x] 5.1 Spike: Star CloudPRNT media types and Danish letters; decide the job format and write it into design.md
- [x] 5.2 `POST/GET/DELETE /cloudprnt` with Basic authentication and the print queue (slip on payment and phone order, copy, morning sheet); verify with a simulated printer in tests (poll, fetch, confirm, unconfirmed again, wrong secret)

## 6. The till

- [x] 6.1 `POST /vaerksted/orders` for *Telefon* (pickup, card, wish, slot, unpaid, slip queued) and *I butikken nu* (paid, no slip); verify limits and sales counting in tests
- [x] 6.2 "+ Ny ordre" screens (B8a, B8b); verify a phone order end to end at 390 px

## 7. Anledninger

- [x] 7.1 Admin routes for occasions: list, toggles, edit with tiers and the funeral flag, the featured choice; photo upload (1 MB, JPEG/PNG/WebP), order and delete; `GET /photos/:id`; verify in route tests — *2 Dec: `GET/PATCH/PUT /vaerksted/occasions[/:id]`, `POST /vaerksted/occasions` (new, hidden, last, link made from the name and never changed), `PUT /vaerksted/featured`, `GET /occasions` now publishes `featured` (null when hidden); `POST /vaerksted/occasions/:id/photo` takes the bytes as sent, reads type and size from the bytes themselves (no image library), refuses over 1 MB (413) or anything but JPEG/PNG/WebP (415), and replaces the main photo and its stored file; `GET /photos/:id` cached for a year (a new photo gets a new id). Photo order and delete are not built: the storefront shows only the main photo, and B5 draws one (raised with Felix). 12 route tests; 224 backend tests pass*
- [x] 7.2 "Anledninger" (B4) and "Ret anledning" (B5) with the phone-side resize; storefront shows uploaded photos instead of stand-ins; verify by uploading a large phone photo — *2 Dec: B4 and B5 from the frames with the proposals in DD-52; the front page reads her featured choice; the image optimiser is limited to `/api/photos/`, `/stand-ins/` and `/brand/`. Checked at 390 px: a 4000 × 3000 photo shrunk to 1600 × 1200 (158 KB) and shown on the occasion page; sold out and the featured bouquet reached the shop. A real iPhone photo is still to try*

## 8. Levering og kapacitet

- [x] 8.1 Limits by kind in the capacity rule (deliveries, funerals, pickups per slot); verify the spec scenarios in tests — *2 Dec: `placeOrder` checks a delivery against the ordinary or the funeral limit (any funeral bouquet makes it a funeral delivery, from the occasion's current flag, as I dag counts); pickups meet only their slot; counter sales nothing; still one step under the day's lock. The old test "a full day" (pickups filling the day) was replaced by the spec's two scenarios plus the mixed order; all three fail against the old rule. 226 backend tests pass*
- [x] 8.2 Settings routes and the screen (B6): fee, card price, weekdays, cut-off, opening hours, closed dates, postcodes, the three limits; verify a closed date and a full day on the storefront — *2 Dec: `GET/PUT /vaerksted/settings` in one transaction, with orders on newly closed days reported; B6 from the frame with the proposals in DD-53. Checked: closed dates leave the shop's dates at once (browser), a lower delivery limit refuses the next delivery (route test); 233 backend tests pass*

## 9. Salg

- [x] 9.1 ~~Sales route and screen: today, week, month against the period before, top three occasions~~ (v2 replaced the screen B7 with the monthly email E2): the month's sales by email on the first morning of the month; expired and refunded excluded; verify with test orders from web, phone and counter — *2 Dec: built in the morning job from E2 (sent once, retried the next morning on failure, to her login address); "Mere" no longer links to a Salg screen. 3 tests with web, phone, counter and expired orders; 243 backend tests pass*

## 10. Jobs

- [ ] 10.1 `/jobs/retry-emails` and `/jobs/morning` (pickup reminders, morning sheet, clears sold out: Felix 2 Dec, DD-52); the GitHub Actions schedule; verify in tests and by one manual run of the workflow — *2 Dec: routes, the morning sheet (DD-54) and `.github/workflows/jobs.yml` built; 6 route tests; 240 backend tests pass. Left open until the manual run: needs `JOB_SECRET` and `JOBS_URL` as repository secrets and the merge into the default branch* — *4 Dec: the change is archived for the merge; this run is listed in the roadmap under "Carried over" (Felix sets the two secrets, then runs the workflow once)*

## 11. Checks and records

- [x] 11.1 Playwright: sign-in by code, I dag, a phone order, toggling sold out reflected on the storefront; all pass — *2 Dec: `frontend/e2e/back-office.spec.ts`: sign-in by password and the code read from Mailpit (skipped without `E2E_OWNER_EMAIL`/`E2E_OWNER_PASSWORD`, the owner's own login, which only Felix has), the redirect without a session, I dag, a phone order on a day weeks ahead, sold out reaching the occasion page and put back. Full suite: 19 pass, 1 skipped (the sign-in, until Felix sets the two variables)*
- [x] 11.2 Hand-over rows (login email, printer secret, GitHub secrets, passkeys and the domain); process note; screenshots in `docs/design/implemented/`; validate the change — *2 Dec: rows for the login email, passkeys and the domain, `PRINTER_SECRET`, `JOB_SECRET` and `JOBS_URL`; process note kept per step; screenshots for B2–B8, E1, E2 and the morning sheet; `openspec validate` passes*
