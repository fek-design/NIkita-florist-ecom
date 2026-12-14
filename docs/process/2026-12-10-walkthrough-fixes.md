# Fixes from the agent walkthroughs (10 Dec 2026)

Branch `fix/walkthrough-bugs`. Decision entry: [DD-70](../design-decisions.md). Input: [agent walkthroughs](../research/2026-12-10-agent-walkthroughs/README.md).

## Goal

Fix the technical bumps the five agent walkthroughs found, before the human test, so the people in the test meet the design rather than the bugs. Felix's split (10 Dec): the agent runs are **quantity tests** that find what breaks once the shop is live; the person tests are about UX, fixes and how things feel. This note covers the first kind.

## Inputs

- Findings A1–A7 and the keyboard and screen-reader notes in the walkthrough README.
- Brand guide 1.1 (focus ring), DD-24 (Ink buttons), the capacity rules in `backend/src/orders/capacity.ts`.

## What was wrong, and the fix

| Finding | Cause | Fix |
|---|---|---|
| A2: Saturday offered, refused at checkout | The calendar knew closed days but not full ones; the day was full (capacity 5, agents' unpaid holds counted) | `GET /delivery/full-days?slugs=` returns delivery days at or over the limit; funeral orders against their own limit. The order form strikes them out. The checkout error now says to pick another day in the cart and links there |
| A3: "Ret" opened an empty page and made a second line | The link went to the occasion page with nothing to say which line | `?ret=1` fills the form from the cart's first line; the button becomes "Gem ændringen" and replaces the line |
| Focus ring invisible on "Gå til betaling" | The ring was Ink inside, Paper outside: the Ink part merged with the Ink button and the Paper part with the Paper page | Swapped to Paper inner, Ink outer. Brand guide 1.2 |
| Screen reader stayed put after navigation | Next.js client navigation does not move focus | `RouteFocus` moves focus to `<main id="indhold">` on every path change except the first load |
| Card and wish fields: focus left on the button | No focus handling | Focus moves into the field when it opens, back to the button when removed |
| notHome choice could be skipped | The form uses `noValidate` and the radios had no `required` | Added `required` (the form's own check reads it) |

## Options considered

- **Full days: refuse at the date step with a message, instead of striking out.** Rejected: the user still picks first and is told no after; striking out matches how closed days already look (consistency, P11).
- **Count only paid orders as full.** Rejected: the checkout already counts unpaid holds, and the calendar must agree with the checkout or A2 returns.
- **"Ret" as an edit form inside the cart.** Rejected: a new pattern on Felix's cart screen; reusing the occasion page keeps his design and needs no new layout.
- **Focus ring: a thicker Ink ring only.** Rejected: on Ink buttons it still disappears. The two-tone swap works on all three grounds.

## Changes of mind

- I first read the Saturday refusal as a date bug. Checking the database showed it was real capacity: the agents' own unpaid holds had filled the day. The bug was that the calendar did not know.
- My first test orders failed on database constraints (delivery needs a recipient; phone orders must be pickup). The tests now make web orders with a Stripe payment channel.

## How it was checked

- Backend: 4 new tests in `full-days.test.ts` (an ordinary day full, a funeral day full only for funeral slugs, a bad slug refused); all backend and frontend unit tests pass.
- Playwright on an iPhone 13 profile with capacity lowered to 4: 11 Dec struck out in the calendar; edit from the cart opens with "Gem ændringen" and the card text, saving leaves one line; focus lands on `indhold` after navigation; the ring shows on the Ink button. Capacity restored to 5.
- `npm run test:e2e`: 30 passed, 1 skipped (as before).

## Open

- A1 Stripe business name and A4 MobilePay: Stripe dashboard settings, Felix's accounts.
- A5 listing the delivery area and A6 opening hours in the footer: design, Felix's call.
- "Gem ændringen" is a proposal; Felix decides the wording.
- "Ret" fills from the first line only, because the cart holds one bouquet per order today. If the cart grows to several lines, the link must carry the line's index.
- Arrow keys inside choice groups (severity 2) are not done.
