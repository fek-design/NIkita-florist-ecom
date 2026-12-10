# Agent walkthroughs, 10 Dec 2026: summary

**What this is:** five AI agents, each acting as one persona, drove the local build in a real browser (Playwright) through the same four scenarios as the [human test kit](../2026-12-10-usability-test/README.md). **This is an agent walkthrough, not a usability test with people.** Agents find broken flows, dead ends and inconsistencies well. They cannot tell how a person feels, what they trust, or what they would actually do.

**Setup:** the local build (`next dev`, branch `DevEnv` at the time, so without the hero split of DD-69), test data, Stripe test mode. Stripe's card form does not render in headless Chromium, so every paid order was finished with a signed `checkout.session.completed` webhook, the same way the e2e test does it.

| Persona | Device | Report |
|---|---|---|
| Mette, 34, busy first-time buyer | iPhone 390 × 844 | [busy-first-time-buyer.md](busy-first-time-buyer.md) |
| Hanne, 68, careful, larger text | Android 360 × 740, text 125 % | [older-careful-buyer.md](older-careful-buyer.md) |
| Lars, 45, weak 4G in a field | Android 360 × 800, throttled network and CPU | [rural-slow-network.md](rural-slow-network.md) |
| Sofie, 29, keyboard only | Laptop 1280 × 800 | [keyboard-only-desktop.md](keyboard-only-desktop.md) |
| Anders, 52, sceptical comparer | iPhone 390 × 844 | [sceptical-comparer.md](sceptical-comparer.md) |

## Two kinds of test (Felix, 10 Dec)

The project uses two kinds of test, for two kinds of problem:

| | Agent walkthroughs (this folder) | Tests with people ([test kit](../2026-12-10-usability-test/README.md)) |
|---|---|---|
| What they are | **Quantity tests**: many runs, many devices, conditions and paths, cheap to repeat | **UX tests**: few people, watched while thinking aloud |
| What they find | Technical bumps: the bugs and broken paths real customers would hit once the shop is live (a day offered then refused, a lost cart line, a missing setting, slow loading) | How it feels and what people understand: trust, wording, what they look for first, where they hesitate |
| What follows | Bug fixes on `fix/` branches, re-run the walkthrough | Design changes, decided by Felix and logged in the decision log |

So the findings below are treated as defects to fix, not as design decisions.

## Task outcomes

| Task | Mette | Hanne | Lars | Sofie | Anders |
|---|---|---|---|---|---|
| 1 This month's bouquet and price | S | S | S | S | S |
| 2 Birthday delivery to 4300, card, paid | SD | SD | SD | SD | SD |
| 3 Funeral bouquet, own pickup, pickup time | S | S | S | S | S |
| 4 Kalundborg 4400, phone and opening hours | S | S | S | S | S |

S = success, SD = success with difficulty. Task 2 was hard for everyone. One cause is real (below); one is partly an artefact: five agents ordering at once filled Saturday's capacity.

## Problems seen by more than one persona

Severity on Nielsen's scale (4 = catastrophe, 3 = major, 2 = minor). This is a merged view; the reports have the evidence.

| # | Problem | Seen by | Severity | Suggested fix |
|---|---|---|---|---|
| A1 | Stripe's payment page says "Betal **fekdesign**", not the shop's name | all five | 3–4, launch blocker | Stripe dashboard: public business name and logo (a setting, not code) |
| A2 | The calendar offers a day that checkout then refuses ("Dagen kan desværre ikke længere vælges"), and the payment page has no way to choose another day | Hanne, Lars, Sofie, Anders | 3 | Re-check capacity when the day is chosen and in the cart; let the checkout error change the day. Partly an artefact of five parallel agents, but the mismatch is real |
| A3 | "Ret" in the cart opens an empty product page: size, date and card text are lost, and adding again gives two bouquets | Hanne, Lars, Sofie, Anders | 3 | "Ret" edits the existing line with its choices filled in |
| A4 | Checkout promises MobilePay; Stripe showed Apple Pay, Link and Klarna, not MobilePay | Mette, Lars, Sofie, Anders | 2 (verify on a real phone) | Turn MobilePay on in Stripe (checkout-payment 4.5), or change the wording until then |
| A5 | The delivery area "Holbæk og omegn" is never listed; you find out by typing a postcode | Mette, Anders | 2 | A short list of postcodes or towns where delivery is mentioned |
| A6 | Opening hours only on the front page, not in the footer | Lars, Sofie, Anders | 2 | Opening hours as a footer row |
| A7 | Stand-in photos: the funeral bouquet is a pink party bouquet identical to "Bare fordi", not marked "Eksempel" | Hanne, Anders | 3 before launch | The owner's photos (photo day); until then mark every stand-in |

## Status after Felix's review (10 Dec)

| # | Status |
|---|---|
| A1 | Not a problem in the preview: the Stripe account is Felix's test sandbox, so his handle shows. Set the shop's public business name when the owner's own Stripe account goes live |
| A2 | Fixed: full days are struck out in the calendar ([DD-70](../../design-decisions.md)) |
| A3 | Fixed: "Ret" opens the line filled in and saves over it (DD-70) |
| A4 | Cause found: MobilePay is switched off in the test sandbox's payment-method settings (read through the Stripe API on 10 Dec: `mobilepay: off`). The checkout code leaves the methods to the dashboard (D-017), so it is a dashboard switch, not code. Turn it on in the sandbox to test, and in the owner's live account at launch |
| A5 | Deferred to after launch (Felix): the area is set once the owner knows from a few months of orders how far she can realistically deliver |
| A6 | Felix: makes sense. Footer is his design, so it waits for his placement |
| A7 | Unchanged: stand-ins never show in production; the owner's photos replace them before launch |

## Problems seen by one persona, worth checking

- **Focus** (Sofie, 3): after following a link inside a page, nothing has focus. The focus ring is nearly invisible on the dark buttons. In choice groups, arrow keys do nothing.
- **Slow first load** (Lars, 3): taps ignored until about 24 s on a throttled first visit. Measured on `next dev`, so it must be measured again on production (Lighthouse) before drawing conclusions.
- **A required choice not marked as required** (Mette, 2): the first "Betal" was blocked by "Hvis ingen er hjemme".
- **The gift checkbox** (Mette, 2): "Buketten skal leveres til en anden end mig" is easy to scan past (relates to DD-39).
- **The calendar popup** covers the total and the add-to-cart button until a day is picked (Hanne, 2).
- **No final summary** of recipient, address and card text before paying (Hanne, 2).
- The footer's hotmail address and "Facebook (link følger)" look unfinished (Anders, 2): placeholders for the owner's details.

## What worked

- The postcode check answers at once and offers pickup when delivery is impossible.
- Pickup slots are clear.
- The price line spells out the full sum, the same everywhere, including on Stripe.
- The skip link and the field errors work by keyboard.
- Facts load before photos, and the loading wave keeps the page from jumping.
- A double tap on "Læg i kurven" adds only one bouquet.
- Larger text never caused sideways scrolling.

## What to do with this

The human test (when it runs) checks whether people hit A2, A3 and the gift checkbox, and whether A1 actually stops them. A1, A4 and A7 need no test: they are settings and content to fix before launch.
