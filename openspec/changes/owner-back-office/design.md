# Design

## Context

See proposal.md for why. The explore of 30 Nov, with every option turned down and the reason, is in [docs/process/2026-11-30-owner-back-office.md](../../../docs/process/2026-11-30-owner-back-office.md). The hi-fi set (B1–B8, P1, E1, E2) is the visual reference; DD-16 to DD-23 and the owner's answers of 27 Nov are the rules. Today: no admin code exists; the frontend calls the backend through the `/api` rewrite, so the browser only ever talks to the frontend's own address; the daily limit counts every order (pickups included); shop details are constants in two places (`frontend/src/lib/shop.ts`, `backend/src/email/order-emails.ts`) plus `OWNER_EMAIL`; `expire.ts` exists but nothing calls it on a schedule.

## Goals / Non-Goals

**Goals:**
- The owner's day needs no screen at all when the printer works: slips print, the pinboard is the status.
- What changes day to day or month to month is hers to change (DD-23), from her phone.
- No new supplier; one new dependency (WebAuthn), recorded in the decision log.

**Non-Goals:**
- Several staff accounts or roles (one owner, interview 16 Nov).
- Refunds from the back office (done in Stripe's dashboard; roadmap cut list).
- Add-ons (chocolate): their own change once prices are confirmed in writing.
- Epson printers: one brand is built (Star); Epson Server Direct Print is a later option.

## Decisions

1. **Passkeys with `@simplewebauthn/server` and `/browser`** (the most used WebAuthn library for Node; MIT). Tables: `owner` (one row: login email, password hash with Node's `scrypt`, no extra library), `passkeys` (credential id, public key, counter, transports, name), `login_codes` (hash of the 6-digit code, expiry 5 min (Felix, 1 Dec: 10 was too long), attempts, one use), `sessions` (hash of a random token, 30 days). The relying party is the frontend's host (`SITE_URL`); the session cookie is `HttpOnly`, `Secure`, `SameSite=Lax`, set through the `/api` rewrite so it belongs to the shop's own address. Mutating admin requests also require a custom header and a same-origin `Origin`, against cross-site requests. Code requests are limited (3 per 15 min, 5 tries per code); wrong passwords are counted on the one owner account, and 5 in 15 minutes pause the password sign-in for 15 minutes (Felix, 1 Dec), except on devices she has signed in on before: those carry a `nn_device` cookie (random token, hash in `known_devices`, 400 days, `SameSite=Strict`), count only their own wrong passwords and lose their standing after five (OWASP device cookies), so an attack cannot keep her out. Not per IP: behind the `/api` rewrite the backend sees the frontend's address, not the visitor's; flood protection per address belongs to the host's firewall. Rejected: SMS (cost, supplier, weaker), printed recovery codes (Felix: "no one wants to keep track of a sheet"), a login service (supplier with customer data), Microsoft sign-in (Azure registration to hand over).
2. **The owner account is created by a command**, `npm run owner:create -w backend`, which asks for the login email and password through a hidden prompt (secrets never in chat or code); the first sign-in uses the email code, then she adds her passkey.
3. **Shop details in one table** (`shop_details`, one row), seeded from today's constants; `GET /shop` public and cached like the catalogue; `PUT /admin/shop` changes them and emails the login address. The frontend reads them with a cached server function and passes them to client components as props; the `SHOP` constants and the email copy are removed. `OWNER_EMAIL` only seeds "orders go to" and is then unused; `MAIL_FROM` stays an environment setting (it belongs to the sending mailbox).
4. **Photos in the database**: `photo_files` (bytea, content type, width, height, size) referenced by `occasion_photos`; served at `GET /photos/:id` with a long cache and an ETag, reached by the storefront as `/api/photos/:id`, so `next/image` optimises them like local files (`images.localPatterns` if Next 16 requires it). The phone resizes to at most 1600 px, JPEG quality about 0.82 (typically 200–400 KB) before upload; the server refuses more than 1 MB or another type (Vercel's 4.5 MB body limit is never reached). Stand-ins stay until an occasion has its own main photo.
5. **Star CloudPRNT**: `POST /cloudprnt` answers the printer's poll ("job ready?"), `GET /cloudprnt` hands over the oldest unconfirmed job, `DELETE /cloudprnt` marks it printed; jobs live in `print_jobs` (order, kind: slip, copy or morning sheet, created, printed). The printer authenticates with HTTP Basic credentials set on its own settings page; the secret is an environment variable with a hand-over row. Poll interval set to 15–20 s on the printer. **Job format to be settled by a spike** (task 5.1): Star's documented media types for CloudPRNT and how Danish letters (æ, ø, å) are encoded; the slip is the same content as the email slip (DD-16, cut-out card box).
6. **Limits by kind**: `shop_settings.daily_capacity` becomes the delivery limit (5), a new `funeral_capacity` (10), and `occasions.is_funeral` (true for Bisættelse). Pickups count only against `pickups_per_slot`. The advisory lock per day stays, so the check and the insert remain one step.
7. **Featured occasion**: `shop_settings.featured_occasion_id`, published as `featured` in `GET /occasions` only when that occasion is visible.
8. **Orders from the owner**: `POST /admin/orders`; source `phone` (pickup only, `paymentChannel` "on_pickup", payment state "unpaid", slip queued) or `counter` (`paymentChannel` "in_shop", paid, no slip, today, no slot). Same pricing function as the web, so the card costs the same.
9. **The back office's address is `/vaerksted`, not `/admin`** (Felix, 30 Nov: scanners try `/admin` first). Not a protection in itself (the passkey and the code are), but it removes most automated password guessing and log noise; robots.txt deliberately does not name it (it is public), the pages carry `noindex` instead. The backend's routes moved with it (`/vaerksted/auth/…`).
9a. **Admin frontend** under `/vaerksted`, not linked from the storefront, `noindex` and disallowed in `robots.txt`; screens follow B1–B8 with Polaris patterns (index → details, one primary action per screen). Server pages check the session with the backend and redirect to `/vaerksted/log-ind` without it.
10. **Jobs**: `POST /jobs/expire-orders` (exists), `/jobs/retry-emails`, `/jobs/morning` (pickup reminders, morning sheet) behind `JOB_SECRET`; a GitHub Actions workflow calls them every 15 minutes and at 05:30 UTC (06:30 Danish winter time).

## Risks / Trade-offs

- **Passkeys are tied to the domain.** A passkey made on the `…vercel.app` address will not work on her own domain later. Mitigation: the email code still works, and adding a passkey on the new domain takes a minute; written into the hand-over.
- **No printer to test against yet.** The CloudPRNT protocol is built and tested against a local simulator of the printer's requests; the real check waits until she has the printer. The morning print is the fallback until then.
- **Her Hotmail is the fallback's strength.** Two-step login on Hotmail is recommended to her in the hand-over.
- **Four days, a lot of screens.** Order of work follows her day: sign-in, I dag and printing, the till, then upkeep and settings, then sales and jobs. If time runs out, the sales overview goes last.
- **Provisional limits** (Felix): the funeral rule is the best of four imperfect options; to revisit after her first weeks.

## Open Questions

- Which Star model (CloudPRNT, 80 mm, cutter; cable or Wi-Fi), confirmed with Felix before she buys; does the shop have a network cable or only Wi-Fi?
- The shop's own domain and when it comes (decides when passkeys are added again).
