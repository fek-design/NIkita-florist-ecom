# Hi-fi design set

**Started:** 23 Nov 2026 · **Change:** [`hifi-design`](../../openspec/changes/archive/2026-12-02-hifi-design/) · **Branch:** `feature/hifi-design` (off `feature/storefront`, Felix's choice, because the design log is not merged yet)
**Related:** [Design decisions](../design-decisions.md) (DD-15) · [Design rationale](../../ref/Design-Rationale.md) · [Storefront note](2026-11-19-storefront.md)

## Goal

One complete hi-fi set, from the front page to the order confirmation and the owner's back office, made from proven patterns and Felix's competitor analysis, so it can be built and then improved through tests on the live page.

## Inputs

- Felix's front page in Figma, with footer C already placed by him, and DD-01 to DD-14.
- Lo-fi wireframes C (shop) and D (back office), `ref/wireframes/lofi/`.
- Felix's competitor boards, `ref/competitor/` (Bloomit, Interflora, Kaj Larsen), with his own annotations.
- Public Baymard articles on homepage, navigation, cart, checkout and confirmation; Shopify Polaris for admin lists and details.
- The storefront, catalogue and back-office specs.

## Options considered

- **Mobbin** (Felix's suggestion, with a question mark). Dropped: the project has no paid plan (removed 11 Nov), its free tier shows a few screens per app, and it shows what apps do, not whether it works for users. Felix chose Baymard plus the competitors instead.
- **Variants per choice, as for the front page.** Rejected by Felix: four weeks left, and tests on the live page are better evidence than Claude's variants.

## What the competitor boards say (Felix's notes, summarised)

| Competitor | Take | Avoid |
|---|---|---|
| Bloomit | Trust badges under the product; price/size pools; card text on the product page | Recipient name and address asked before add-to-cart: a barrier before the decision |
| Interflora | Emotional hero; a card with text; order overview in the cart | Upsells twice; better on a separate step, or not at all (choice overload) |
| Kaj Larsen | Delivery or pickup as two buttons; I dag / I morgen / Anden dato; predetermined choices for people who don't know flowers; summary before payment | Slow, crowded navigation, green overlays on products; card text hidden in the cart |

## Work log

- **Front page analysis (23 Nov).** Felix's front page matches the proven patterns at almost every point (table in design.md). Two gaps, marked as proposals for him rather than changed: the hero has no words saying what the shop is (Baymard: 42% of mobile homepages set wrong expectations), and the payment methods are not shown anywhere before checkout. Two changes made under existing rules: a heading in Inter moved to Ancizar Serif (brand guide), and "Begravelse" to "Bisættelse" (DD-03).
- **Hi-fi draft built in Figma (23 Nov).** Page "Hi-fi (arbejde)": S1–S8 (front page to confirmation, including the out-of-area state and the added-to-cart sheet) and B1–B6 of the back office; B7 (sales) not built. Exported to `docs/design/hifi/draft-2026-11-23/`. Built on Felix's front page (cloned, then the logged decisions applied) and his footer C. Stand-in photos are the ones from Felix's mockup; Tak shows "Foto kommer".
  - *Slip:* a batch that timed out was retried while the first was still running in Figma, which left duplicate screens. They were deleted; afterwards batches were kept small and checked before any retry.
  - Tab bar in the back office follows Apple's and Material's bottom navigation for 3–5 top destinations; this source was not in design.md's list and is added.
- **New owner insight, mid-build (Felix, 23 Nov).** The owner works analogue: technology is a medium she accepts, not something she enjoys; less time on the screen means more time with flowers. Today her orders hang as paper on a pinboard, and she prefers printed slips. This undercuts the back-office draft, which assumes she manages orders on the phone. Building stopped at B6; options in the reply to Felix, decision pending.
- **v1 frozen; first decisions for v2 (Felix, 23 Nov).** Felix chose the receipt-printer route (no printer exists yet, so the order email carries the same slip until one is bought), a morning sheet, and the pinboard as the status (DD-16, DD-17). He asked that no documentation be deleted: v1 is kept as a Figma page and in `docs/design/versions/v1/`, and the working page continues as v2. His concern, still open: with everything on paper, how does a customer know when a pickup is ready or when a delivery comes? He dislikes having to keep a long time window free for a delivery himself.
- **v2 draft (23 Nov).** Felix chose pickup slots (DD-18) and delivery during the day with not-home instructions (DD-19), and parked the question of how she drives. Built in Figma on the working page: S4c pickup slots, the checkout and confirmation changes, the order slip at 80 mm (black and white, because receipt printers print one colour), the morning sheet, the pickup reminder email, and a back office cut down to "I dag" with exceptions; sales became a monthly email. The back-office spec delta is in the change. Exported to `docs/design/hifi/draft-2026-11-23-v2/` with a table of what changed from v1 and why.
  - *Slip, repeated:* another batch timed out and finished late, putting one morning-sheet row in the wrong section. Caught in the screenshot and moved.
  - The pinboard owner questions (pickups per hour, printer, delivery round) were added to the owner interview note.
- **Sign-in added (23 Nov).** Felix noticed B1 had only a heading. Built B1 (email, password, "Husk mig på denne telefon i 30 dage", log ind) and B1b (6-digit code, here by SMS) to meet the back-office spec's second factor. Because the owner should spend as little time on screen as possible, a passkey ("Log ind med Face ID") is drawn as Forslag 3: one touch, two factors in one (the phone and her face or finger), rated phishing-resistant by NIST SP 800-63B. The 30-day memory also cuts how often she signs in. Both are proposals for Felix.
- **Customer accounts, asked by Felix (23 Nov).** Not added: guest checkout only is P4 and in the roadmap's out-of-scope list. Answer and reasons in the reply.
- **Passkey chosen (DD-20).** Felix: an authenticator app is too complicated for the owner, and a password alone leaves her stuck when she forgets it. B1 now leads with "Log ind med Face ID"; password and SMS code are the fallback. The back-office spec delta changes "Protected sign-in" accordingly.
- **Orders outside the webshop (DD-21, 23 Nov).** Felix asked whether the owner should be able to use the system like a till for phone and counter orders, so nothing goes untracked. Claude first read it as a payment question and proposed a payment link; Felix corrected that: she already takes MobilePay, so the gap is tracking, and restaurant tills solve it (type → category → item → modifiers, ticket to the printer). He then limited phone orders to pickup, which removes the address and most of the typing. Built as B8a/B8b with "+ Ny ordre" on "I dag". Add-ons drawn as Forslag 4, because the catalogue has none.
- **v2 frozen (23 Nov).** Felix decided the proposals (DD-22): the intro line stays but leads into the recommended bouquet; payment methods in the footer; add-ons approved and waiting for the catalogue (a task, so it is not lost). He filled in his reason for DD-14 (let the customer fall in love with the product before the fee), approved the tier picker, and decided that everyday content such as the featured bouquet is the owner's to change (DD-23, drawn on B4). The owner questions are held for her first test of the built shop. v2 frozen on its own Figma page and in `docs/design/versions/v2/`; the working page is now "Hi-fi (arbejde → v3)".
