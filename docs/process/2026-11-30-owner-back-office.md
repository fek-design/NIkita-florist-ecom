# Owner back office (week 4)

**Change:** `owner-back-office` · **Branch:** `feature/owner-back-office` (off `feature/occasion-page-choices`)
**Inputs:** back-office spec (16 Nov, outdated), hi-fi B1–B8, DD-16 to DD-23, owner interview 27 Nov, the compressed schedule (feature freeze 3 Dec)

## Goal

Give the owner what she needs to receive, print and manage orders, register phone orders, and keep her occasions, limits and details up to date, with as little screen time as possible (DD-16).

## The explore, 30 Nov

Felix asked for every recommendation to be weighed against what it turns down ("it sounds good at a glance but is it the best solution here?"). That changed two of Claude's first suggestions.

**Sign-in fallback.** Weighed: passkey with SMS (DD-20), with an email code, with printed recovery codes; email link only; Microsoft sign-in; a login service; password with an authenticator app. What decided it: the fallback is the weakest door, and passkeys sync to a new phone, so it is rarely used. Claude's first suggestion was the email code; on weighing, printed recovery codes came out stronger and fitted her liking for paper, so Claude recommended them instead. Felix chose the email code: "no one wants to keep track of a sheet, it takes a certain person". Condition written down: she turns on two-step login on Hotmail.

**Her details everywhere.** Felix asked whether her email and details could be kept in one place. Weighed: code constants (today, two copies), environment variables, one database record edited by her. Chosen: one record, with the login email guarded by a fresh passkey and a code, and an email on every change.

**Photos.** Weighed: upload now, Felix puts them in as files, files now and upload later, links to Instagram. Felix: build the upload now ("I know it will come"), stand-ins until 7 Dec. Storage weighed: Vercel Blob, the database, Cloudinary. Chosen: the database, so the photos are in the backup and "can move with her if she decides something else in the future" (Felix).

**Printing on arrival.** Claude first offered email-to-print, a browser kept open, a print service and a print button, and recommended email-to-print. Felix: the functionality of the open browser is what is wanted, "how they do it in Interflora". A search found no public description of Interflora's florist system (only that it runs its own, IFOS, since 2018), but found the restaurants' answer: receipt printers with cloud printing (Star CloudPRNT, Epson Server Direct Print), where the printer fetches slips from the server and nothing else must stay on. Chosen: Star CloudPRNT, with "Print dagens sedler" each morning as the fallback, since there is no same-day ordering (Felix).

**Limits.** Checking the code showed the daily limit counts pickups too, so five pickups would block every delivery, while her limit of five is about driving. Weighed: limits by kind, counting trips by address, a limit per occasion, deliveries only. Felix: "I don't have a really good solution for this or think any of these are", chose limits by kind as provisional.

**Sales, the till, jobs.** Numbers only; the till gets the same card and wish as the web; the scheduled jobs run on GitHub Actions as D-012 decided.

## Decisions

See design.md and the decision log entries of 30 Nov. Each cites a principle or is marked as Felix's call.

## Open questions

- The Star model and the shop's network.
- The shop's own domain (passkeys must be added again on it).
- For the owner: how many bouquets can she make in one day in all? (A total limit, Felix 1 Dec; not set until there is data.)

## Build log

- **Data (30 Nov).** Migration 0010; phone orders needed their own payment state (`unpaid`), because `pending` means "being paid through Stripe, with a hold".
- **Sign-in (30 Nov).** Backend: password and code by email, passkeys with `@simplewebauthn`, 30-day sessions as a hash of an HttpOnly cookie, an own header on every change against cross-site requests, three codes per 15 minutes, five tries per code. The route tests found that a made-up passkey answer without a challenge crashed the route; now refused. Frontend: B1 and B1b from the frame, with DD-41's wording. The shop pages moved into a `(shop)` route group so the back office has no shop header; an unknown address now answers 404 instead of 200 as a side effect.
  - *Browser check with a virtual authenticator:* the whole sequence works (code, add Face ID, sign out, Face ID). Two slips caught on the way: the "Face ID er sat op" message vanished at once (a page refresh removed its panel); and the six code boxes, first drawn as a background pattern and then by letter spacing, drifted and scrolled in the browser. Now one invisible field with six boxes that display the digits.
  - *A temporary local owner* (`ejer@localhost`, a throwaway password) was inserted for the checks; Felix replaces it with `npm run owner:create -w backend`.
  - *Raised, not built:* "Glemt adgangskoden?" from the frame. A reset by email would make her mailbox the only key; to decide with Felix.
- **Moved from `/admin` to `/vaerksted` (30 Nov).** Felix: routing the back office under `/admin` is "a rookie mistake", as scanners try it first. Agreed, with the honest caveat that a less obvious address is not protection in itself (the passkey and the code are); it removes most automated password guessing and noise. Found while moving: robots.txt listed `/admin`, which advertised it, since robots.txt is public; it is no longer named there. The dev server kept an old compiled copy after the folder move (file watching on the cloud-mounted drive) and had to be restarted. `owner:create` now also removes passkeys, so the test passkey from the browser check cannot outlive the temporary account.
- **Her details in one place (30 Nov, tasks 3.1–3.3).** Backend first (public details without "orders go to", saving with a notice email, the guarded login-email change, emails reading the details, `OWNER_EMAIL` retired), then the website reading them, then the screen. Three slips on the way:
  - A change did not show on the front page until the second visit: cached data has a tag the save clears, but the front page is also kept as a finished page; the save now also marks the shop's pages for a fresh render. Checked: first visit after a save shows the change.
  - Next stopped on an unstable value while prerendering under the back office's guard; the guard is now explicitly request-time (`connection()`), which it should be anyway.
  - Twice today the dev server kept serving old code or styles after files changed (once after the folder move, once for new CSS classes), so the tab bar was missing and the hydration check complained. The code was right; restarting the dev server fixed it. Likely file watching on the cloud-mounted drive: worth knowing when something looks impossible.
  - "Mere" as a fourth tab is Claude's proposal (DD-46); Salg and Butiksoplysninger had no place in B2's three tabs.
- **I dag and the order (1 Dec, tasks 4.1–4.2).** Built from B2 and B3 of v2. The backend lists paid web orders and phone orders (to pay at pickup) by delivery date, counts by kind against DD-43's limits, and gives each slip, or all slips for a day, as a page to print. Leaves out web orders still being paid, expired ones and counter sales. The screens follow the frames; the count line is a proposal (DD-47). "Print sedlen igen" and "Print dagens sedler igen" open the device's print dialog on the slip until the Star printer exists.
  - The route test caught that the seed still has the placeholder limit of 15; her 5 is in migration 0008, so the live database is right and the test expects the seed's value.
  - The dev server again served old code (a new function "was not a function"); a restart fixed it.
  - Next refused the order page's fetch outside a loading boundary; the content is now inside one, as on I dag.
  - *Checked:* at 390 px with four local sample orders (#1043–#1046): order, sort, counts, the card box, the formatted phone numbers, and the slip page for a whole day. *Not checked:* the print dialog on a real iPhone (the hidden-frame print is untested on Safari); to try on Felix's phone.
  - *Left out, raised:* "Luk for bestillinger i dag" (DD-47).
- **Felix's review of I dag, and the sign-in limits (1 Dec).** Felix wanted a total on each day; he could imagine 15+ orders being too much but is "not a florist", so no limit on it until there is data; the question goes to the owner. The total took a second try: first as the first item of the counts line, where at 390 px the line wrapped and left "1" apart from "afhentning"; now on the right of the date, where B2 had its count, with non-breaking spaces in the counts. "Luk for bestillinger i dag" is dropped (Felix: approving or stopping orders by hand is tedious for both sides; tune the limits from data). The code now lasts 5 minutes (Felix: 10 too long), and Felix asked to think about rate limiting already. Looking at the code: codes were limited, but a wrong password only cost a 400 ms wait, so guessing had no ceiling. Added a pause after 5 wrong passwords in 15 minutes (DD-48). A limit per visitor address was considered and turned down, because the backend only sees the frontend server behind the /api rewrite.
- **The pause, changed (1 Dec).** Felix questioned the pause on the account: an attacker who never gets in can still keep her out. I had written that trade-off down and accepted it because Face ID is never paused, but that undersold the cases without Face ID (not yet set up, a new device, the new domain). Three options put to Felix: device cookies (OWASP), a growing wait for everyone, an unlock link by email. Felix chose device cookies after asking how easy they are to fake (a random token, stored as a hash: as hard as faking a session; only stealing it from her browser works, and five wrong passwords from it end its standing), and set the aim: secure for the 99 %, keep the load off the server, make guessing impossible in reasonable time. Route tests: her device gets through during a pause, a made-up cookie does not, a device loses its standing after five wrong, signing in again keeps the same device. *Not checked in a browser:* two cookies set at once through the /api rewrite (covered by route tests only).
- **Layout audit of B2 and B3 (1 Dec).** Felix: "do we have reasons why everything is where it is and why there isn't something in place of it?" Honest answer: reasons for *what* is there (DD-16, DD-17, Polaris index → details), mostly not for *where*. The audit marks each element with its source or "no reason", with three sourced proposals; Felix took all three (print per day, chevrons, payment badge) and added a general one: too many values one has to guess. Every such value now has words (DD-49). The annotated screenshots were first drawn with the markers on top of the content (they hid text); now they sit in a margin beside the phone frame. Cost noted: B3 is longer with labels.
