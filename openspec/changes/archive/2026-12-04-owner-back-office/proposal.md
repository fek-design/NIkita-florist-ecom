# Proposal

## Why

Orders can be placed and paid, but the owner has no way to receive, print or manage them, to register phone orders, or to change her own occasions, prices, limits and details. Week 4 of the compressed schedule (30 Nov – 3 Dec, feature freeze 3 Dec) is the back office. The back-office spec dates from 16 Nov and still describes products, categories and status buttons, which the hi-fi set and decisions DD-16 to DD-23 have since replaced; the owner interview of 27 Nov added her numbers and her wish that slips print by themselves. The explore of 30 Nov with Felix settled the open forks; the process note records what was turned down and why.

## What Changes

- **Sign-in with a passkey** ("Log ind med Face ID"), with a 6-digit code to her login email as the fallback instead of SMS (DD-20 changed). Thirty-day sessions; no customer page links to the back office.
- **"I dag":** today's and tomorrow's orders by delivery date with the day's count against its limits; an order's detail with everything for the bench. **No status buttons** (DD-17): the slip on the pinboard is the status.
- **Slips print by themselves** on a Star receipt printer through **Star CloudPRNT**: the printer asks the backend for new slips; no computer has to stay on. Fallback: "Print dagens sedler" in the morning (there is no same-day ordering).
- **"+ Ny ordre" (the till, DD-21):** *I butikken nu* in one tap, and *Telefon* (pickup only, paid at pickup) with the same card and wish fields as the web, so every order gets the same slip and counts against the same limits.
- **Anledninger:** shown and sold out as one-tap toggles; edit name, intro, the three prices and sizes, and **photos uploaded from her phone**, stored in the database (resized on the phone). Stand-in photos stay until her own are uploaded on 7 Dec.
- **"På forsiden nu":** she chooses the featured bouquet (DD-23).
- **Levering og kapacitet:** delivery fee, card price, weekdays, cut-off, opening hours, closed days, postcodes, and **limits by kind**: deliveries per day (5), funeral deliveries per day (10), pickups per hour slot. Pickups no longer count against the delivery limit. Provisional (Felix: the best of four imperfect options; revisit after her first weeks).
- **Butiksoplysninger:** her public details (name, address, phone, email, CVR, Facebook) and where orders go, in one place the website and emails read; the login email changes only after a fresh Face ID and a code to the new address; every change emails her.
- **Salg:** orders and revenue incl. moms for today, this week and this month, and the top three occasions.
- **Scheduled jobs** (GitHub Actions, D-012): expire unpaid orders and resend failed emails every 15 minutes; at about 06:30 send pickup reminders (DD-18) and queue the morning sheet.
- **BREAKING (spec):** the back-office requirements for products, categories and one-tap status are removed.

## Capabilities

### New Capabilities

- `shop-details`: the shop's public details and where orders go, kept in one place and read by the website and the emails.
- `order-printing`: slips and the morning sheet printed by a cloud receipt printer, with a manual fallback.

### Modified Capabilities

- `back-office`: sign-in, the order screens, occasion upkeep, settings and sales are rewritten for the decisions since 16 Nov; products, categories and status buttons are removed; the till and the featured bouquet are added.
- `catalog`: occasion photos are stored with the shop's data; an occasion can count as a funeral; the featured occasion is published.
- `orders` (introduced by `checkout-payment`, not yet archived): daily limits by kind of delivery, orders registered by the owner, and the pickup reminder.

## Impact

- **Backend:** new tables (owner account, passkeys, sign-in codes, sessions; shop details; photo data; print jobs), migrations from 0010, admin routes behind the session, the CloudPRNT endpoint, the job routes; new dependency for WebAuthn (`@simplewebauthn/server`, with a decision-log row); capacity rule changes.
- **Frontend:** the `/vaerksted` area (sign-in, I dag, order, + Ny ordre, Anledninger, Levering og kapacitet, Butiksoplysninger, Salg), `@simplewebauthn/browser`; the storefront and emails read shop details from the API instead of constants.
- **Accounts and hand-over:** no new supplier. A GitHub Actions schedule with `JOB_SECRET`; the printer's server address; rows in `docs/handover.md` for the login email and the printer.
- **The owner buys** a Star printer with CloudPRNT (model confirmed with Felix first) and turns on two-step login on her Hotmail.
