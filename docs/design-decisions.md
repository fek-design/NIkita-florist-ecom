# Design decisions

Every key design choice on a screen: what was chosen, why, the principle or evidence behind it, what was rejected, and how it is tested. Format from [Design-Rationale section 5](../ref/Design-Rationale.md). Numbered **DD-01** and up (stack decisions use D-, brand decisions B1–B12).

The choices are Felix's: Claude builds 2–3 variants at phone size with reasoning, Felix picks and says why (CLAUDE.md, "Design decisions are Felix's"). Variant boards live in `ref/design/`; images of chosen and rejected variants and annotated screenshots live in `docs/design/`.

Evidence grades as in the design rationale: **A** primary source, **B** reputable secondary, **C** practitioner advice or our own inference (a hypothesis to test).

---

## To confirm

Choices Claude made alone before this rule existed. Each goes to Felix with the screen it belongs to.

| Choice | Where it was made | Goes to Felix with |
|---|---|---|
| ~~Navbar 72 px high, half-moon logo 110 px wide~~ | Brand board, 17 Nov | Settled by DD-09 |
| ~~Tier picker as three equal buttons, chosen one filled Ink~~ | Brand board, 17 Nov | Approved by Felix, 23 Nov (in S4 and B8a) |
| ~~Cards as Paper with a 1 px Sand border~~ | Brand guide, 17 Nov | Settled by Felix's design: occasion cards are photo, name and price with no border |

---

## Decisions

### DD-01 Felix designs the screens in Figma
Date: 2026-11-21 · Principles: P11 · Evidence grade: C (*opinion*: authorship in a design education)
Decision: Felix makes the hi-fi screens himself in Figma (first: the front page, `ref/mockups/iPhone 18 Pro - HiFi.pdf`). Claude builds them exactly and may change only font sizes and the spacing around elements and text, plus what Felix explicitly hands over (DD-02, DD-06 to DD-08).
Rejected: Claude's variant board for the front page (`ref/design/storefront/front-page.html`, 19 Nov), kept as a record of the alternatives considered; Claude designing and Felix reviewing.
Test: Felix can argue every element of each screen at the exam.

### DD-02 Paper as the page background, not white
Date: 2026-11-21 · Principles: P11 · Evidence grade: C
Decision: The mockup's white background becomes Paper `#F7F4EF`, the brand ground. Felix's permission, 21 Nov.
Rejected: white (not in the palette; breaks the 60/30/10 split built on Paper).
Test: the brand board and the built page side by side use the same ground.

### DD-03 "Bisættelse", not "Begravelse"
Date: 2026-11-21 · Principles: P10 · Evidence grade: C
Decision: The occasion keeps the catalogue's name, Bisættelse; the mockup's "Begravelse" was a placeholder word.
Test: names in the built pages match the catalogue.

### DD-04 A featured bouquet at the top of the front page
Date: 2026-11-21 · Principles: P6, P11 · Evidence grade: C
Decision: The front page opens with one featured bouquet ("Jul og advent", "Månedens buket", button "Se fra … kr."): the seasonal bouquet when there is a season, otherwise the most popular. Prices come from the catalogue; the mockup's prices are dummy text.
Rejected: occasions straight away and facts first (variants A1 and A2 on the 19 Nov board).
Note: the catalogue has no "featured" or seasonal bouquet yet. This needs a small data change (see the storefront plan).
Test: usability task: "Find this month's bouquet and its price."

### DD-05 Photo direction per place
Date: 2026-11-21 · Principles: P6, P8 · Evidence grade: C
Decision:
- **Occasion photos:** the bouquet only, possibly held in a hand; no people.
- **Front page hero:** a person working with the flowers, face not shown.
- **"Besøg Nikita":** Nikita herself, preferably in front of her shop.
The photos in the mockup only show the feel and what each photo should contain; none of them is used.
Rejected: people in occasion photos (draws the eye from the bouquet, P6).
Test: usability question: "How big do you expect this bouquet to be?" (P6), and "Would you trust this shop?" (P8, the owner's own photo).
*Amended 9 Dec by DD-67:* occasion photos are now one per size, the bouquet held in a hand with the arm leaving the frame, cut out onto the photo ground at a fixed scale. The hero changed too (Felix, 8 Dec): her shelf with the featured bouquet, a still life, instead of a person working; the doorway photo of Nikita holding a bouquet goes to "Besøg Nikita", which this entry already asked for.

### DD-06 Logo lines scale with the logo
Date: 2026-11-21 · Principles: P11 · Evidence grade: C
Decision: The logo's thin lines (circle, divider) keep the same proportion at every size. In Figma: resize with the Scale tool (K). On the web: a version with the lines converted to filled shapes, so they cannot stay thick when the logo shrinks. Felix's gripe, 21 Nov.
Test: the logo at 110 px and at full size, side by side, with the same line-to-logo ratio.

### DD-07 Icons in Phosphor Light
Date: 2026-11-21, chosen 2026-11-23 · Principles: P11 · Evidence grade: C (measured)
Decision: Phosphor icons in the Light weight (lines about 1.1 px at 24 px), closest to the hairlines and letter strokes of the logo. Felix's choice from the weight comparison (`docs/design/storefront/icon-weights.png`).
Rejected: Regular (about 1.5 px, too heavy next to the logo, Felix); Thin (about 0.75 px, matches the logo circle but turns faint at 24 px on a phone).
Test: icons and logo side by side at the navbar size; icons recognisable in the usability test.

### DD-09 Navbar logo at the brand minimum
Date: 2026-11-21 · Principles: P9 · Evidence grade: C (measured)
Decision: The half-moon logo in the navbar is 110 px wide, the brand guide's minimum, and the navbar grows to fit it. Felix's permission.
Rejected: 58 px wide as in the mockup (the name's capitals are about 5 px tall: unreadable; `docs/design/storefront/icon-weights.png`).
Test: the name is readable at arm's length on a phone in the usability test.

### DD-10 Text in Ink, not black
Date: 2026-11-21 · Principles: P11 · Evidence grade: C
Decision: All text uses Ink `#2D2A26` instead of the mockup's `#000000`. Felix's permission.
Test: the contrast table (`ref/brand/contrast.md`): Ink on Paper 13.0:1.

### DD-11 Corner radius 4 px
Date: 2026-11-21 · Principles: P11 · Evidence grade: C
Decision: Buttons and photos use the brand guide's 4 px radius instead of the mockup's 8 px. Felix's call.

### DD-12 Linen instead of wireframe greys; photos load without jumps
Date: 2026-11-21 · Principles: P7, P11 · Evidence grade: A for the threshold (Google, CLS ≤ 0.1), C for the rest
Decision: Photo placeholders and dividers use Linen instead of `#E6E6E6` / `#DFDFDF`, which came from the lo-fi wireframe kit. Every photo reserves its size and shows Linen while loading; photos below the first screen load as the visitor scrolls, the hero first. Felix: "we should have something in place for the images' lazy loading".
Test: Lighthouse layout shift (CLS) on the front page under 0.1.

### DD-13 Top four occasions on the front page, all on the category page
Date: 2026-11-21 · Principles: P1, P2 · Evidence grade: C
Decision: The front page shows the four best-selling occasions; "Se alle" opens the category page (`/anledninger`) with every occasion. Until orders exist, the owner's sort order stands in for "best-selling". Felix's call.
Rejected: all occasions on the front page (with five, the two-column grid leaves an empty cell and the front page grows with every new occasion).
Test: usability task: "Find flowers for a thank-you" (Tak is not in the top four, so it tests "Se alle").

### DD-14 Delivery facts on the occasion page only
Date: 2026-11-23 · Principles: P3 · Evidence grade: C
Decision: The delivery facts (fee, area, cut-off, pickup) are not added to the front page. They sit on the occasion page with the delivery choice, and the fee appears as soon as a postcode is entered, before anything goes in the cart. Felix's choice (option c). Why, in his words: let the customer fall in love with the product first. The 80 kr. will always hurt; better that someone who leaves does so knowing what the shop offers than leaves at once. (He calls it the sunk-cost effect: time spent choosing makes the fee easier to accept.)
Rejected: a short delivery block on the front page under the featured bouquet (a); the facts in the footer (b).
Risk, stated honestly: P3 asks for the fee before the visitor chooses. Here a visitor meets it after choosing an occasion but before the cart, so it is never a surprise at checkout.
Test: usability task "Hvad koster levering til 4300?": time to answer and where people look first. If most look on the front page first, revisit a) or b).

### DD-08 Footer: Sand band with tap rows (variant C)
Date: 2026-11-21, chosen 2026-11-23 · Principles: P9, P11 · Evidence grade: C
Decision: The footer is a Sand band with the full logo, text and icons in Paper (5.1:1). Kontakt lists email, phone, address and Facebook as full-width 48 px rows between Linen lines; below them the CVR number and links to Handelsbetingelser and Privatlivspolitik. Felix's reason: it follows the brand guide, where bands and the footer are Sand (the 30% share).
Kept from Felix's design: the content (logo, Kontakt, email, phone, Facebook), Ancizar Serif heading, icon + text rows. Added and accepted: address, CVR (placeholder until the owner supplies it), the two legal links (CLAUDE.md override 1).
Rejected (`docs/design/storefront/footer-variants.png`): A, Felix's side-by-side layout on Linen (the email only fits beside the 120 px logo at 14 px); B, a centred stack on Linen (centred lists scan slower).
Test: usability task "Ring til butikken" from the bottom of the front page; contrast already checked (Paper on Sand 5.1:1).

### DD-15 One hi-fi set from proven patterns, then tests
Date: 2026-11-23 · Principles: all; process decision · Evidence grade: n/a (process)
Decision: The remaining screens, front page to checkout and the back office, are made as one hi-fi set in Figma, in Felix's design language. No new patterns: each element follows Baymard, Nielsen Norman Group, Shopify Polaris (back office) or Felix's competitor boards, and cites it; anything else is marked "Forslag". After Felix's review the set is improved through usability tests on the live page, and each version is kept (`docs/design/versions/vN/`). Felix's call. Mobbin was considered and dropped again (no paid plan; it shows what apps do, not whether it works); Baymard's tested findings were preferred.
Rejected: 2–3 variants per key choice for every screen (does not fit the four weeks left); Mobbin as the pattern source.
Test: the versions' changelogs show which test findings changed the design.

### DD-16 Orders reach the owner on paper (how it prints: DD-42)
Date: 2026-11-23 · Principles: P1 (her phone is not her workplace), back-office spec purpose ("less of her time than the phone orders it replaces") · Evidence grade: C (owner's way of working, via Felix)
Decision: Every order becomes a printed slip for her pinboard, laid out for a receipt printer (80 mm), the same way kitchens receive tickets and florist networks send work slips. She has no printer yet, so until one is bought the order email is laid out as the same slip and printed by hand. A morning sheet at 7:00 lists the day's deliveries and pickups. Felix's call, after the owner's preference for paper.
Rejected: managing orders on the phone (v1's back office; she treats technology as a medium, not a pleasure, and less screen time means more time with flowers); a printer with its own email address (no printer to build on).
Test: minutes per day the owner spends in the back office, measured in the usability test and after a week of use.

### DD-17 The pinboard is the order status
Date: 2026-11-23 · Principles: none beyond DD-16 · Evidence grade: C
Decision: No status buttons in the back office. A slip on the pinboard is an order to make; a slip taken down is done. Felix's call.
Rejected: one-tap statuses on the phone (v1, B2/B3); a QR code on each slip to scan when done.
Consequence: the back-office spec's "Order handling from one screen" (status in one tap) changes. Open: how customers learn when a pickup is ready or roughly when a delivery comes, without the owner having to act (Felix's concern, 23 Nov).

### DD-18 Pickup at a time the customer chooses
Date: 2026-11-23 · Principles: P2 (the date, and here the hour, is part of the product) · Evidence grade: C (CMP-K: Kaj Larsen offers pickup with a schedule; click-and-collect convention)
Decision: A customer who picks up chooses a one-hour slot within opening hours on the occasion page. The slip prints the slot in large type. On the morning of the pickup an automatic email says when and where the bouquet is ready. The owner does nothing; nobody keeps a long window free. Felix's call, from his own annoyance at long waiting windows.
Rejected: a "klar til afhentning" message the owner sends by hand (she would have to act, against DD-16/DD-17).
Open for the owner: opening hours and pickups per hour (owner questions 2 and 8).
Test: usability task "Bestil en buket, du selv henter i morgen eftermiddag"; afterwards, can the participant say when to come?

### DD-19 Delivery during the day, with instructions for when nobody is home
Date: 2026-11-23 · Principles: P2, P3 · Evidence grade: C (CMP-K: "Hvis modtageren ikke er hjemme, må vi …")
Decision: Delivery is promised for the chosen day ("i løbet af dagen"), not a window. Checkout asks what to do if the recipient is not home (by the door, with a neighbour, or call the buyer). For Bisættelse it asks when the flowers must be there at the latest, because a funeral has a fixed time. No messages need the owner to act. Felix's call (option a).
Rejected: a "på vej" message from one scan of the morning sheet (b; parked until it is known how she drives, owner question 10); morning/afternoon at checkout (c; binds her round to the customers' choices).
Test: in the usability test, ask the buyer whether "i løbet af dagen" is enough; collect what they would want instead.

### DD-20 The owner signs in with a passkey (fallback changed 30 Nov, see DD-41)
Date: 2026-11-23 · Principles: P9; DD-16 (least screen time) · Evidence grade: A (NIST SP 800-63B rates passkeys as phishing-resistant multi-factor)
Decision: "Log ind med Face ID" (a passkey) is the main way into the back office: one touch, and it counts as two factors (her phone and her face or finger). Password plus a 6-digit SMS code remains for the first sign-in on a new phone and as the fallback. "Husk mig i 30 dage" keeps her signed in. Felix's call.
Rejected: an authenticator app as second factor (too complicated for the owner, Felix); password with no second factor (the spec requires one, and a forgotten password would still lock her out).
Test: in the usability test, time from opening the admin link to the "I dag" screen.

### DD-21 Orders taken in the shop or by phone are registered like a till
Date: 2026-11-23 · Principles: DD-16 (one paper flow), capacity in the back-office spec · Evidence grade: C (restaurant tills: order type → category → item → modifiers → ticket to the printer)
Decision: "+ Ny ordre" on the "I dag" screen registers orders that do not come through the webshop, so every order counts against the day's capacity and pickup slots, gets the same slip, and appears on the morning sheet and in the monthly figures. Two types: *I butikken nu* (registered in one tap, no slip) and *Telefon*, which is **pickup only**: occasion, size, optional comment, day and slot, name and phone, and "Ved afhentning" or "Allerede betalt". No payment runs through the system; she keeps taking MobilePay as today, and Stripe stays the online gateway. Felix's design, from restaurant tills; phone orders limited to pickup by Felix so she never types an address.
Rejected: a payment link sent to the customer (the problem was tracking, not payment); a card terminal linked to the system (hardware, a second payment flow, past feature freeze); a count-only "+1" capacity button (no slip, no record).
Open: add-ons ("upsells") as one-tap buttons need add-on products in the catalogue first (Forslag 4); how many orders come by phone or over the counter (owner question 11).
Test: time to register a phone order, target under 30 seconds, in the owner walkthrough in week 4.

### DD-22 The four hi-fi proposals
Date: 2026-11-23 · Principles: P8, P5, P9 · Evidence grade: B/C (sources per proposal in `openspec/changes/archive/2026-12-02-hifi-design/design.md`)
Decision (Felix):
- **Forslag 1, intro line on the front page:** yes, but it leads into the recommendation: "Håndbundne buketter fra Nikitas værksted i Tuse. Lige nu anbefaler hun:" followed by the featured bouquet, which is the seasonal one or else the best-selling (DD-04). The prime spot under the hero recommends a bouquet rather than only describing the shop.
- **Forslag 2, payment methods in the footer:** yes.
- **Forslag 3, passkey:** yes (DD-20).
- **Forslag 4, add-ons as one-tap buttons on shop orders:** yes, added once the catalogue has add-ons. Kept as an open task so it is not forgotten.
Test: front page first impression in the usability test ("Hvad sælger butikken, og hvad ville du købe?").

### DD-23 Everyday content is the owner's to change
Date: 2026-11-23 · Principles: back-office spec purpose · Evidence grade: C
Decision: What changes day to day or month to month is editable in the back office, even if Felix ends up maintaining the shop: the featured bouquet on the front page ("På forsiden nu · Skift" on B4), sold out, closed days, prices and photos. Code changes are only for what changes rarely. Felix's call.
Test: in the owner's first test, can she swap the featured bouquet without help?

### DD-24 Supporting text is toned down
Date: 2026-11-23 · Principles: P9 (contrast kept), P11 · Evidence grade: C (visual hierarchy: fewer elements competing for attention)
Decision: Descriptions, hints, meta lines and helper text use Sand instead of Ink (role token `--color-text-muted`; Sand on Paper 5.1:1, AA). Headings, prices, choices and buttons stay Ink, so they lead. On Linen panels supporting text stays Ink, because Sand on Linen is 3.8:1. The owner asked for simple; Felix found the hi-fi set busy even where the extra text is optional. Felix's call.
Rejected: removing the optional text (it answers real questions: size, fee, cut-off); a new grey outside the palette (brand rule: one palette).
Applies from v3; built into the frontend from the start. Figma working page to follow.
Test: in the owner's first test and the usability test, ask what people noticed first on the occasion page.
*Note 9 Dec (DD-68):* the occasion cards had their prices as Sand supporting text, against this entry; now Ink (Felix).

### DD-25 The customer's email is checked three ways
Date: 2026-11-25 · Principles: P4 (guest checkout), DD-18 (the pickup reminder goes by email) · Evidence grade: C
Decision: In checkout (S7) the email gets a typo suggestion ("Mente du …@gmail.com?"), a second field "Gentag e-mail", and is shown again in the summary before "Betal". Felix's call: the confirmation and the pickup reminder must arrive, and a typo means neither does.
Trade-off, stated honestly: the repeat field adds one field. A normal delivery has 8 fields and Bisættelse 9, one over Baymard's guide figure of about eight; Baymard advises against confirmation fields because people paste the first into the second.
Rejected: typo suggestion and summary only (Claude's recommendation); the repeat field only.
Test: in the usability test, time on the checkout form and whether anyone pastes into the repeat field; count bounced confirmation emails after launch.
**Source check, 16 Dec:** the claim above that "Baymard advises against confirmation fields" has no source in this log and could not be found on Baymard's site; search results point the other way (a Baymard article titled "Account 'Sign Up': Ask to Confirm E-mail, Not Password", and a report that Baymard saw users paste into such fields and suggested blocking paste). The article itself could not be read. Until it is, the report (draft v5, 5.1) argues only from what is sourced: pasting or autofill defeats the field, and Baymard's checkout figures, where most sites can manage with 8 form fields.
*Amended 17 Dec (Felix), after the usability test:* the browser may fill the first email field (`autoComplete="email"`) but not "Gentag e-mail" (`autoComplete="off"`), so most people type the address once and a person still writes the check. Evidence from the [two sessions](research/2026-12-16-usability-test/synthesis.md): both typed both fields by hand (the shared test phone held no saved addresses, so autofill was not seen); the 57-year-old made several typos and had to be told the fields must match, the 20-year-old found it "lidt irriterende". The field caught no wrong address on its own; its cost was visible. Built on `fix/email-repeat-autofill` with an e2e test of both attributes; still to check on Chrome Android and iPhone Safari. The repeat field's meaning was never written in the original request ("a repeat field"), which is how it came to accept autofill (report v6, 5.1).

### DD-26 A light skeleton wave on photo areas
Date: 2026-11-25 · Principles: P7 (light; no layout shift), P9 (reduced motion respected) · Evidence grade: C
Decision: While a photo loads, and where no owner photo exists yet, a soft band of Paper light slides across the Linen photo area. It stops when the photo has loaded and is off for visitors who ask for reduced motion. Felix's call ("very lightweight").
Trade-off, stated honestly: on areas with no photo yet the wave keeps running next to "Foto kommer", which reads a little like loading; the text keeps it clear. All areas are like this until the owner's photos arrive.
Rejected: plain Linen only (DD-12 as first built).
Test: Lighthouse layout shift stays under 0.1; in the usability test, nobody waits for a photo that is not coming.
*Amended 9 Dec by DD-67:* the trade-off above is fixed. The wave runs only while a photo is on its way (and under the occasion page's skeleton); an area with no photo stands still with a tulip and "Foto kommer". The ground is now the photo ground, not Linen.

### DD-27 The navbar stays at the top
Date: 2026-11-25 · Principles: P1 (phone: menu and basket in reach) · Evidence grade: C
Decision: The navbar is sticky: it stays at the top of the screen while the page scrolls, so the menu and the basket are always one tap away. Links that jump within a page land below it. Felix's call.
Trade-off: it takes 72 px of the screen at all times (about 9 % of an 844 px phone screen, less of the visible area in Safari or Instagram).
Rejected: a navbar that scrolls away with the page (as built first); one that hides on scroll down and returns on scroll up (Felix: elderly visitors "lose it" when it disappears, and the shop's buyers include older gift senders; also more motion and code).
Test: in the usability test, can people reach the basket from the bottom of a long page without scrolling back up?

### DD-28 A layout grid and 8 px spacing, for phone, tablet and desktop
Date: 2026-11-25 · Principles: P1 (mobile first, not mobile only), P11 (one system, fewer stray values) · Evidence grade: B (Material Design 3 window size classes and layout grid; 8-point spacing as used by Material and Shopify Polaris)
Decision: Phone under 600 px: 4 columns, 16 px margins and gutters. Tablet 600–1199 px: 8 columns, 32 px margins, 24 px gutters. Desktop from 1200 px: 12 columns of 72 px with 24 px gutters, 1128 px in all, centred. Layout spacing uses steps of 8 (tokens `--space-1` to `--space-10`); inside a single small part (button, row, badge, input) half steps of 4 are allowed. Coloured bands (footer, navbar) stay full width; their content keeps to the grid. Running text is capped at about 70 characters (`--measure`) where desktop layouts are built. Felix's call ("divisible by 8"; "we shouldn't neglect the desktop and tablet").
Follows from it on the phone: the card gap from the Figma frame (10 px) became 16 px, and a handful of 10, 12, 20 and 2 px gaps moved to the nearest step.
Rejected: 16 desktop columns so that column counts are divisible by 8 too (fiddly, unusual); a narrower 936 px desktop; an extra step for small laptops.
Next: tablet and desktop frames for S1, S3, S4 and S6/S7 in Figma, each element citing its pattern, for Felix to review before they are built.
Test: no horizontal scroll and content edges on the grid at 390, 768, 1280 and 1600 px (checked 25 Nov); in the usability test, one session on a laptop.

### DD-29 Tablet and desktop layouts: side by side from 600 px (replaced 27 Nov, see DD-31)
Date: 2026-11-26 · Principles: P1 (mobile first, not mobile only), P2 and P3 (price and fee visible before choosing), DD-28 · Evidence grade: B (Baymard product page, cart and checkout layouts; Shopify checkout)
Decision: From tablet width the long phone column splits in two. Occasion page: photo 7 columns, choices 5 (tablet 4 + 4), and the photo stays in place while the choices scroll past (Felix). Front page: photo 7 + recommendation 5 (tablet 4 + 4) with a 3:2 photo, bouquet name at the front-page heading size (40 px) and intro line 20 px; the top four occasions in one row; "Besøg Nikita" as a landscape photo across 6 columns beside centred text, heading 32 px; footer C in three columns (tablet: logo above two). Cart: items and delivery 7, totals and button 5. Checkout: form 7 with the pay button at its end, "Din ordre" 5 on the right, following the scroll (Felix). On tablet, the category page, cart and checkout keep the phone layout in the middle 6 columns. Felix's calls; he cared about the feel more than per-screen frames ("we just needed to nail the feel").
Rejected: the first frames (26 Nov), where the hero's 6:5 photo and the tall portrait in "Besøg Nikita" left awkward empty space beside short text (Felix: slightly in the hero, very in the about section); images kept as `docs/design/hifi/working-v3/grid/*-rejected-too-much-space.png`. Also rejected: a photo that scrolls away on the occasion page (the button would sit below a laptop screen's fold with the photo gone).
Test: in the usability test, one session on a laptop: does the person find "Læg i kurven" without scrolling back up, and does anything read as empty?

### DD-30 One column on every screen size: the phone layout, centred (reverted the same day, see DD-31)
Date: 2026-11-27 · Principles: P1 (mobile first), P11 (one system, less to learn), DD-28 · Evidence grade: C (opinion: Felix preferred the feel of the live one-column site over the two-column frames)
Decision: Tablet and desktop keep the phone layout: the same order and the same single column, centred in 8 of the 12 desktop columns (744 px; on tablet the full width). The front-page hero sits in the column from tablet up, and the occasion photo keeps its shape but never grows taller than about 70 % of the screen, so on a 1280 × 900 laptop the intro line, the recommended bouquet and its button show on the first screen. Navbar and footer bands stay full width with their content in the same column. Felix's call: he likes the live design better than the Figma frames.
Rejected: the two-column layouts of DD-29 (photo beside choices, form beside the order), kept as images and in the Figma section marked "AFVIST"; the live column at the full 1128 px (the hero filled the first screen, cards 550 px wide, checkout fields 1128 px wide); capping only the photos. With one column the sticky photo and the sticky "Din ordre" from DD-29 have nothing to stay beside and are dropped.
Known trade-off: "Besøg Nikita" keeps its portrait photo beside short text, which on a wide screen leaves empty space under the text, the same thing Felix found awkward in the first two-column frames.
Test: in the usability test, one person on a laptop: is anything on the first screen of the front page and the occasion page missed?

### DD-31 Tablet and desktop keep the live layout; only the hero is lower
Date: 2026-11-27 · Principles: P1, DD-22 (the intro line leads into the recommendation) · Evidence grade: C (opinion: Felix)
Decision: Tablet and desktop keep the layout the site already had: the phone's order in the 1128 px grid of DD-28. The only change is the front-page hero: it stays an edge-to-edge band, but from 600 px up it is about half the space under the sticky navbar (480 px at most; Felix settled on 50 % after 36 % felt too small; first built at 60 % / 560 px, which Felix found "comically big", then at 36 % of the whole screen, which ignored the 72 px the navbar always takes) instead of 6:5, with the photo filling and cropped. On a 1280 × 800 laptop it is 364 px instead of 1,067 px (navbar and hero together 436 px), so the intro line, the recommended bouquet and its button show on the first screen. The phone is unchanged. Felix's words: "tidy up the hero so it's not as big but same format".
Rejected: DD-30's 744 px column, built and reverted the same day (Felix: "it's worse now"; images kept as `docs/design/implemented/2026-11-27-column-rejected-*.png`); DD-29's two columns (Figma section marked "AFVIST").
Misread, recorded honestly: when Felix said he liked the live design, Claude took it as an invitation to choose how much of it to keep and offered a narrower column as the recommended option; what he wanted was the live layout as it was, with only the hero tidied.
Known: on desktop the occasion photo, the cards and the checkout fields stay as wide as the grid (the occasion photo is taller than a laptop screen). Left as Felix's live design; the laptop session in the usability test will show whether it matters.
Test: in the usability test on a laptop: is the recommendation on the front page noticed without scrolling?

### DD-32 "Besøg Nikita" from tablet up: smaller portrait, text centred beside it
Date: 2026-11-27 · Principles: P11 (less empty space, fewer competing areas), brand type scale · Evidence grade: C (opinion: Felix found the section "a bit too empty")
Decision: From 600 px up the portrait stops at 4 columns (360 px, keeping its shape), the text is vertically centred beside it with the address directly under the text instead of pushed to the bottom, and the text is one step larger on the brand scale (body 16 px, heading 24 px), its lines kept to about 70 characters. The phone keeps the original layout.
Rejected: the live version (507 × 598 px portrait with three lines of text and the address in the bottom corner; image `docs/design/implemented/2026-11-27-visit-1280-rejected-too-empty.png`); the two-column Figma version with a landscape crop (DD-29, rejected with the rest of those frames).
Test: in the usability test on a laptop, does anyone mention the address or the shop visit when asked what they remember from the front page?

### DD-33 The footer says "Sikker betaling" and shows the payment marks
Date: 2026-11-27 · Principles: P5 (payment methods seen before checkout), P12 (honest legal and trust information) · Evidence grade: B (Baymard: trust marks near payment reduce abandonment; CMP-B shows payment marks)
Decision: Under the legal links the footer shows a lock, "Sikker betaling", the MobilePay, Visa and Mastercard marks in Paper, and one line: "MobilePay, Visa/Dankort og Mastercard. Kortoplysninger håndteres af Stripe og kommer aldrig forbi butikken." Felix asked for "100 % sikker betaling" with icons; he chose "Sikker betaling" after Claude raised that "100 %" is an absolute claim (brand voice: nothing invented; Danish marketing law).
Correction found on the way: Stripe does not process the Dankort network ("For co-branded Visa/Dankort cards, Stripe uses Visa", Stripe docs, MobilePay page; Dankort is not in Stripe's card brands). "Dankort" became "Visa/Dankort" in the footer and in checkout; no Dankort mark is shown.
Sources of the marks: Simple Icons 13.21.0 (CC0) for Visa and Mastercard; Wikimedia Commons "MobilePay logo.svg" (public domain), flattened to one colour. Shown in one colour like the rest of the Sand band.
Depends on: MobilePay switched on in the Stripe dashboard (checkout-payment 4.5); until then the footer names a method Stripe does not yet offer.
Rejected: "100 % sikker betaling"; the plain text line alone (DD-22).
Test: in the usability test, ask before checkout how they expect to pay.

### DD-34 "Besøg Nikita" gets more text, the opening hours and a two-click map (map removed the same day)
Date: 2026-11-27 · Principles: P10 (facts people and AI tools can quote), P9 (no tracking without consent) · Evidence grade: C (two-click embeds are common practice on Danish and German sites under the cookie rules)
Decision: Under the photo and the short introduction: a paragraph with only facts the shop has given (the shop and workshop are in Tuse, just outside Holbæk; pick up at the chosen time; call about a special occasion), the opening hours from the back office ("Eksempel" while placeholders), and a map. The map is a Linen panel, "Vis kort, Kortet hentes fra Google Maps, når du trykker"; Google Maps loads only when tapped. Measured: 0 requests to Google before the tap, 33–39 after. The address link stays. On the phone the new text and map run full width under photo and introduction; from tablet up they sit in the text column beside the photo. Felix's call (map instead of only the link, "so it can take up more space and write more text"; two-click chosen over loading at once or OpenStreetMap).
Follow-up: the privacy policy (week 5) must say the map loads from Google when tapped.
Rejected: loading Google Maps with the page (needs a cookie banner, loads Google fonts against the spec); OpenStreetMap.
Changed the same day (Felix: the section "still looks bulky"): the map is taken out; the address moves down above the opening hours as one line ("Tuse Byvej 94, 4300 Tuse"). The extra text and the opening hours stay. With no map, the privacy-policy follow-up falls away.
Test: in the usability test, can people say where the shop is and when it is open?

### DD-35 The recommendation: two texts and a button that fits its text
Date: 2026-11-27 · Principles: P11 (fewer competing elements), DD-22 · Evidence grade: C (opinion: Felix found three texts and a full-width button messy)
Decision: The recommended bouquet's description line is dropped; the intro line leads straight into the name and the button "Se fra 250 kr.", which carries the price. From tablet up the buttons "Se fra …" and "Se alle" fit their text instead of spanning the width; on the phone they stay full width for the thumb (Felix's choice). The description is still on the bouquet's own page.
Rejected: merging the intro line and the name (a shorter h1 says less about the shop); keeping all three texts; narrow buttons on the phone too.

### DD-36 The footer splits from tablet up
Date: 2026-11-27 · Principles: DD-08 (footer C), P11 · Evidence grade: C (opinion: Felix)
Decision: From 600 px the footer is two columns: the full logo larger (200 px instead of 120) on the left, contact, CVR and legal links on the right, and "Sikker betaling" with the payment marks across both below. The phone keeps one column, because at 390 px the logo beside the email address leaves too little room (the reason footer variant A needed 14 px text on 23 Nov). Felix's call.

### DD-37 The front page groups by proximity
Date: 2026-11-27 · Principles: P11 · Evidence grade: B (Gestalt law of proximity; NN/g on visual grouping)
Decision: Inside a group (the recommendation, the occasions, the visit) elements stay 16 px apart; between groups there are 48 px on the phone and 64 px from tablet up, so each reads as its own block. Before, the recommendation ran on into the occasions and the visit at nearly the same spacing as its own lines (Felix: "one long line that continues until the about me section").
Rejected: dividing lines or panels (more elements, against the owner's wish for simple); keeping the spacing.
Test: in the usability test, ask what the front page offers; do people name the recommendation, the occasions and the shop as separate things?

### DD-38 The recommendation: "Jul og advent" under a label, the shop line on its own
Date: 2026-11-27 · Principles: P11, DD-22, DD-37 (grouping) · Evidence grade: C (opinion: Felix; the label comes from his v2 frame)
Decision: Under the hero, the shop sentence "Håndbundne buketter fra Nikitas værksted i Tuse." stands alone as a quiet Sand line (still the page's h1 for search engines). Below it, as one group: a small label "MÅNEDENS BUKET", the bouquet's name and the button with the price. "Lige nu anbefaler hun:" is gone; it tied two unrelated lines together (Felix: "two different lines of text that just kind of are there"). The recommended bouquet is now "Jul og advent", added to the placeholder catalogue first in the owner's order (DD-04 fallback until she chooses in the back office, DD-23), with the Christmas stand-in photo.
Replaces: DD-22's lead-in ("Lige nu anbefaler hun:").
Rejected: one sentence leading into the name with the shop line moved to "Besøg Nikita"; only the shop sentence with the recommendation as the first card.

### DD-39 Checkout delivers to the buyer unless "til en anden" is ticked
Date: 2026-11-27 · Principles: P4 (only what fulfilment needs) · Evidence grade: B (Baymard: "same as" checkbox instead of asking for a second person and address by default)
Decision: The delivery section of checkout (S7) is headed "Levering" and starts with a checkbox, "Buketten skal leveres til en anden end mig", unticked. Unticked, the bouquet goes to the buyer at the delivery address, and the order's recipient is the buyer's name. Ticked, "Modtagerens navn" and "Modtagerens telefon (valgfrit)" appear. Felix's call.
Open risk, stated honestly: many flower orders are gifts, so many customers will have to tick the box. If the usability test shows people missing it (the bouquet would carry the buyer's name), the default can flip to ticked.
Test: in the usability test, give one gift task and one "to yourself" task; count misses.

### DD-40 The occasion page asks only what changes the bouquet: card and wishes behind links, a town or a postcode
Date: 2026-11-28 · Principles: P3 (price before choosing, the card's too), P11 (fewer fields on screen), owner's workflow (DD-16: what she needs is on the slip) · Evidence grade: B (Baymard: optional fields behind a link; combobox for a short known list) and the owner's answers of 27 Nov
Decision: Card and wishes are per bouquet and folded behind links: "+ Tilføj et kort (20 kr.)" (the owner charges 20 kr. a card; priced on the server, its own line on the payment page) and "+ Ønsker til buketten" with the line "Nikita binder med sæsonens blomster og følger dit ønske, så vidt det kan lade sig gøre." (her wording, 27 Nov). The slip prints the wish under its bouquet and the card text in a dashed box marked "✂ KLIP UD", to cut out and put in the card as with Interflora's slips. Delivery asks for "Postnummer eller by" in one field with suggestions from her delivery list. Felix's calls from the explore of 27 Nov (rule: ask only what changes the bouquet or whether delivery succeeds); change `occasion-page-choices`.
Rejected: card and wish once per order (two senders cannot each have a card); the card always shown (the old page); a national address service (15 places do not need one); add-ons in this change (chocolate waits for its own change).
Test: in the usability test, does anyone miss the card link when they want a card? Does a town name find the place without help?

### DD-41 The sign-in fallback is a code by email, not SMS
Date: 2026-11-30 · Principles: P9 (security), DD-16 (least screen time) · Evidence grade: B (NIST SP 800-63B: SMS is a "restricted" authenticator; passkeys sync between a person's devices)
Decision: The passkey ("Log ind med Face ID") stays the way in. When it is not available, her password plus a 6-digit code to her login email opens the back office (10 minutes, one use, five tries). Replaces DD-20's SMS code. Felix's call after weighing seven options in the explore of 30 Nov.
Changed 1 Dec (Felix): the code lasts 5 minutes, not 10 ("too long"); see DD-48.
Condition: she turns on two-step login on her Hotmail, because the shop's fallback is as strong as that mailbox (hand-over sheet).
Rejected: SMS (supplier and cost, weakest of the second factors); printed recovery codes (strongest and on paper, but Felix: "no one wants to keep track of a sheet, it takes a certain person"); email link only (one factor, a mail every time); Microsoft sign-in (Azure registration to hand over); a login service (supplier with customer data, D-013); password with an authenticator app (too complicated, 23 Nov).
Test: in the owner's first week, does she get in without help, and how often does she need the code?

### DD-42 Slips print by themselves through Star CloudPRNT; the morning print is the fallback
Date: 2026-11-30 · Principles: DD-16, DD-17 (the slip is the status) · Evidence grade: B (restaurant order printing: Star CloudPRNT, Epson Server Direct Print)
Decision: A Star receipt printer with CloudPRNT fetches each new slip from the backend by itself, so nothing else has to stay on; 80 mm with a cutter as DD-16 decided. When the printer is off or missing, "Print dagens sedler" in the morning prints all of the day's slips; with no same-day ordering that is enough (Felix). The owner wanted it to "run through the system and print by itself", as at Interflora.
Rejected: email-to-print on an inkjet (Claude's first recommendation; A4 and dependent on email delivery); a browser kept open in a print mode (stops quietly after a restart); a paid print service with a program on an always-on computer; only a print button.
Depends on: the owner buying the Star model Felix confirms, and the shop's network.
Test: during her first week, does every paid order's slip print without her touching a screen?

### DD-43 Delivery limits by kind, pickups apart (provisional)
Date: 2026-11-30 · Principles: owner interview 27 Nov (5 deliveries a day because she drives them; 10 funerals) · Evidence grade: C (Felix's call, marked provisional)
Decision: Ordinary deliveries max 5 a day, funeral deliveries max 10 a day (an occasion is marked as a funeral), pickups only by their hourly slot. Found in the explore: the old rule counted pickups too, so five pickups would have blocked every delivery.
Rejected: counting trips by address (most precise, but hand-typed addresses would miscount); a limit per occasion (more to understand); deliveries only with no funeral limit (funerals would eat ordinary days). Felix: none is really good; revisit after her first weeks.
Test: in December, does a funeral week or a busy Saturday hit a limit she would not have set?

### DD-44 Her details in one place, the login email guarded
Date: 2026-11-30 · Principles: P10 (same name, address and phone everywhere), DD-23 (hers to change) · Evidence grade: B (re-authentication and notice for sensitive account changes, common practice)
Decision: The shop's public details and the address orders go to are one record she edits in "Butiksoplysninger"; the website and the emails read it. Every change emails her login address. The login email itself changes only after a fresh Face ID and a code to the new address, with a notice to the old one. Felix asked for one place instead of her details in several files.
Rejected: constants in code (two copies, a deploy per change); environment variables (still a deploy, only Felix can change them); one email for everything (no printer address, and the login email as easy to change as the phone number).

### DD-45 Photos are uploaded from her phone and stored with the shop's data
Date: 2026-11-30 · Principles: DD-23, D-012 (backups), D-013 (few suppliers) · Evidence grade: C (Felix's call)
Decision: She takes or picks a photo in "Ret anledning"; the phone shrinks it before upload; it is stored in the database, so it is in the backup and moves with the shop. Stand-ins stay until her own are uploaded (photo day 7 Dec).
Rejected: Felix putting photos in as files (a deploy per photo; Felix: "I know it will come"); Vercel Blob (outside the backup, one more thing to move); Cloudinary (a supplier); links to Instagram (they expire).

### DD-46 A fourth tab, "Mere" (proposal for Felix)
Date: 2026-11-30 · Principles: P1 (thumb reach), P11 · Evidence grade: C (the standard "More" tab on phones; Polaris allows up to five tabs)
Decision, proposed: B2's tab bar (I dag, Anledninger, Levering) gets a fourth tab, "Mere", holding Salg, Butiksoplysninger and Log ud, which had no place in it. Built so the screens can be reached; **marked as Claude's proposal**, not yet reviewed by Felix.
Rejected: five tabs (Salg and Butiksoplysninger each a tab; crowded at 390 px for screens she rarely opens); a menu button in the top bar (a second navigation pattern beside the tabs).
Test: in the owner's first week, does she find Salg without help?
**Approved 4 Dec (Felix):** the fourth tab "Mere" as built.

### DD-47 "I dag" counts by kind (proposal for Felix)
Date: 2026-12-01 · Principles: DD-43 (limits by kind), DD-17 (no statuses) · Evidence grade: C (follows from DD-43; wording is Claude's)
Decision, proposed: B2's "3 af 15 pladser" became one line under each day: "Levering 3 af 5 · Bisættelse 1 af 10 · 2 afhentninger", so each count sits next to its own limit. Bisættelse and afhentninger appear only when there are any; deliveries always, as that is the limit she drives to. Pickups list first, by hour, since she has them ready by the slot. Unpaid phone pickups say "betales ved afhentning" in the row. Days after tomorrow with orders are listed too (up to 14 days), so a Christmas order is not a surprise.
Rejected: one total against one limit (DD-43 dropped it); three numbers on the right of the heading (too wide at 390 px).
Left out of B2 for now, raised with Felix: the "Luk for bestillinger i dag" switch (no closing per day exists in the backend beyond closed dates, and with no same-day ordering it would close tomorrow's orders, which needs deciding); "+ Ny ordre" comes with the till (task group 6).
Test: in her first week, does she read the day's load at a glance without asking?

Changed 1 Dec (Felix): the day also shows its total, "3 ordrer", on the right of the date where B2 had "3 af 15 pladser"; the counts by kind sit under it. No limit on the total yet: Felix ("I could imagine 15+ is too much as well, but I am not a florist") would rather tweak the numbers once there is data, so the total is there to read, and the question goes to the owner. The "Luk for bestillinger i dag" switch is dropped, not postponed: Felix, a system where she approves or stops orders by hand is tedious for the shop and the customers; the limits are tuned from data instead. Before: [2026-12-01-admin-b2-i-dag.png](design/implemented/2026-12-01-admin-b2-i-dag.png), after: [2026-12-01-admin-b2-i-dag-total.png](design/implemented/2026-12-01-admin-b2-i-dag-total.png).
**Approved 4 Dec (Felix):** the count line under each day, with the total he added on 1 Dec.

### DD-48 A shorter code and a pause after wrong passwords
Date: 2026-12-01 · Principles: P9 (security) · Evidence grade: B (NIST SP 800-63B: an emailed one-time code valid at most 10 minutes, failed attempts limited; OWASP Authentication Cheat Sheet: throttle per account)
Decision: The emailed code lasts 5 minutes (Felix: 10 is too long; 5 leaves room for a slow Hotmail). Five wrong passwords within 15 minutes pause the password sign-in for 15 minutes, counted on the one owner account, whatever email was typed; during the pause even the right password is refused, so the pause tells nothing. Face ID keeps working. The existing limits stay: 3 codes per 15 minutes, 5 tries per code.
Rejected: a limit per visitor address (the backend sees the shop's own server behind the /api rewrite, not the visitor; a host firewall is the place for that); a lock until someone unlocks it (anyone could then lock her out for good); a new library for rate limiting (counts in memory are lost between server instances; one counter in the database is enough for one account).
Trade-off: someone guessing can keep the password sign-in paused; Face ID is unaffected, which is why it is the way in.
Test: in route tests (five wrong, the right one refused, works again after 15 minutes; a right sign-in starts the count over).
Changed 1 Dec, same day (Felix): "lets say she got hit by an attack, they didn't get through but locked her account. How is she supposed to log in?" Face ID was never paused, but without Face ID (not set up yet, a new device without her keychain, a new domain) an attacker could keep her out as long as they kept guessing. Now with **device cookies** (OWASP, "Slow Down Online Guessing Attacks with Device Cookies"): a device she has signed in on gets a long-lived random cookie (stored as a hash, like the session); such a device counts only its own wrong passwords and is never paused by others; five wrong from the device itself take its standing away. Unknown devices share the account's count as before. Felix weighed it against "secure for the 99 %, not 100 %; it's a small shop": the device cookie is cheap, and the aim stays as he put it: keep the load off the server and make guessing impossible in reasonable time. Rejected at the same time: a growing wait for everyone (still slows her down during an attack); an unlock link by email (one more flow and email).

### DD-49 B2 and B3: print per day, rows that show they open, no guessing
Date: 2026-12-01 · Principles: Nielsen heuristic 6 (recognition rather than recall), P9 · Evidence grade: B (Polaris Card header actions, DescriptionList and Badge; Apple HIG disclosure indicator; Shopify order page) · Audit: [docs/design/back-office/2026-12-01-b2-b3-audit.md](design/back-office/2026-12-01-b2-b3-audit.md)
Decision (Felix, after the audit): "Print sedler" moves from a panel above the list into each day's heading, so the orders come first and tomorrow's slips can be printed the evening before; the "Udsolgt?" hint is removed. Every order row gets a chevron. On B3 the payment status is a badge under the title. And, Felix's general point, every value that relied on experience gets words: "1 af 5 pladser", "lille buket", "Levering til bisættelse", labels over the recipient's and buyer's details, "I alt".
Rejected: the panel under today's orders; keeping the v2 panel; plain rows; payment only at the end; only unpaid moved up.
Test: in the owner's first test, can she say what "1 af 5 pladser" means, and does she find out by herself that a row opens?

Changed 1 Dec, later (Felix: "add some formatting for the order overview, perhaps add names to the orders? It still looks a lot of the same at a glance"): each row now has one bold line, the name, with the kind and place under it and the number and bouquet quietest (Polaris ResourceItem, Shopify's order list). The name is the recipient's on a delivery (as on the slip on the pinboard) and the buyer's on a pickup (who comes in). The time stands apart on the right ("kl. 14–15", "senest 11:00"), so the hours line up; "Ikke betalt" is the same badge as on B3. Screenshot: [2026-12-01-admin-b2-names.png](design/implemented/2026-12-01-admin-b2-names.png) (sample names changed locally so the rows differ as on a real day).

### DD-50 The back office uses the brand's type scale by role
Date: 2026-12-01 · Principles: the brand guide's scale (ref/brand/brand-guide.md), consistency (Nielsen heuristic 4) · Evidence grade: B (the shop's own brand guide)
Decision (Felix): "zoom out … we want consistency. The names are bigger than the day headers, and I'd argue the day is a section and the name is under the section." Every back-office text now takes its role from the scale: page heading 32 px Ancizar Serif (I dag, the order's number and bouquet); section heading 24 px Ancizar Serif (each day; Modtager, Køber, Kommentar on the order; the sections of Butiksoplysninger); item name 16 px Inter semibold (the name on an order row, the time beside it); lead 20 px (the card text); body and buttons 16 px ("Print sedler" was 14); meta 14 px muted (counts, total, number and bouquet, field labels). Before: the day headings were 16 px Inter, the names 20 px, "Modtager" 16 px Inter, the order's title 24 px: sizes chosen screen by screen. Made a standing rule in CLAUDE.md ("One type scale, roles not sizes").
Rejected: keeping the v2 frames' small Inter headings (they predate the scale's use in the back office; font sizes are the one thing the build may adjust).
Test: in the owner's first test, does she read a day as a group of orders?
Screenshots: [b2](design/implemented/2026-12-01-admin-b2-type-scale.png), [b3](design/implemented/2026-12-01-admin-b3-type-scale.png).

### DD-51 The till as built from B8a and B8b (proposals marked)
Date: 2026-12-01 · Principles: DD-21 (a till), DD-50 (type by role), Nielsen heuristic 6 · Evidence grade: C (restaurant tills; Polaris Page primary action)
Decision: "+ Ny ordre (telefon eller butik)" is I dag's primary button under the title, as in B2. B8a: type, occasion, size as choices drawn as buttons (radio inputs underneath; chosen = Ink with a check in the corner, never colour alone); for a phone order "+ Tilføj et kort (20 kr.)" and "Ønske til buketten (valgfrit)", the web's own fields and words (DD-22). B8b: what was chosen as labelled facts, the day (I dag, I morgen, Anden dato), the free hour slots (full ones struck through, "fuldt"), name, phone, payment, "Opret og print seddel"; then the new order opens.
**Proposals for Felix (not in the frames):** a sale in the shop is registered from the first screen with "Registrér salg · 250 kr." instead of "Videre" (DD-21 says one tap; there is nothing more to ask), and the screen stays ready for the next customer with a confirmation; B8a's "Kommentar (valgfri)" became the web's card and wish fields, as the spec asks for the same slip; B8b got a page heading, "Afhentning", for the type rule's page level; "Telefon" is chosen when the screen opens, as drawn in B8a.
Rejected: a separate confirmation screen for a counter sale (one tap more for every sale).
Test: DD-21's target, a phone order registered in under 30 seconds, in the owner walkthrough. Scripted run at 390 px: about 10 seconds of taps and typing.
Screenshots: [b8a](design/implemented/2026-12-01-admin-b8a.png), [b8b](design/implemented/2026-12-01-admin-b8b.png), [result](design/implemented/2026-12-01-admin-b8-result.png), [counter sale](design/implemented/2026-12-01-admin-b8-sale.png).
**Approved 4 Dec (Felix):** all four proposals (the one-tap counter sale, the card and wish fields, the heading "Afhentning", "Telefon" chosen at the start).

### DD-52 Anledninger as built from B4 and B5 (proposals marked)
Date: 2026-12-02 · Principles: DD-23 (hers to change), DD-45 (photos from her phone), DD-49 (chevrons, nothing guessed), DD-50 (type by role), P9 (never colour alone) · Evidence grade: C (Polaris index table and details page; iOS switch)
Decision: B4 as drawn (frame 110:102): "På forsiden nu" in a Linen panel with "Skift", "+ Ny anledning", then one row per occasion with "Vis" and "Udsolgt" as switches in their own columns that change the shop at once. B5 as drawn (110:103): back link, "Ret: name", the photo beside "Tag eller vælg foto", Navn, Kort tekst, the three sizes with price and size in words, "Vis i shoppen", Gem. The photo is shrunk on the phone (at most 1600 px, under 1 MB) and sent with Gem, so Gem is the one moment anything changes. Rows take their type from the scale (name as item, price as meta), not the frame's regular weight (DD-50); the row opens the occasion, so it has the chevron (DD-49).
**Proposals, approved by Felix on 2 Dec:**
- "Skift" opens the visible occasions as choices drawn as buttons (B8's pattern, DD-51); one tap saves. Without her choice the panel says "Den første i listen, til du vælger en." so the fallback (DD-04) is not guessed.
- "Hvad viser billedet?" under a chosen photo: alt text for screen readers (WCAG 1.1.1), pre-filled with "Buket: name".
- "Tæller som bisættelse" as a switch with a hint: the funeral limit (DD-43) needs it per occasion, and the spec asks for it.
- A new occasion starts hidden and gets its link from the name once (shared links and carts keep working when she renames it); the form says so after saving.
- Hidden rows add "· Skjult" after the price, so the state is in words as well as in the switch.
**Raised, not built:**
- The frame's "Udsolgt i dag" is built as drawn, but nothing resets sold out at night, so tomorrow the words are wrong. **Felix, 2 Dec: the morning job clears sold out** (task 10), so the words stay true.
- The spec asks for several photos with roles (main, size, detail), reordering and removing; B5 draws one photo, and the storefront shows only the main photo. Built: one main photo, replaced by a new one. More photos when the occasion page has a place for them.
- The spec asks for the long description to be editable; the storefront does not show it anywhere, so B5 leaves it out as drawn.
- The frame's "Log ud" in the header is not repeated; it lives under "Mere" (DD-46).
Rejected: uploading the photo the moment it is chosen (a second way of saving beside Gem; a half-finished edit would already change the shop); a photo editor or crop on the phone (the storefront crops to 4:5 itself).
Test: in the owner walkthrough, she takes a photo at the bench and saves it; we watch whether "Vis" and "Udsolgt" are understood without explanation. Scripted run at 390 px: sold out reached the occasion page, the front page recommended Bisættelse after "Skift", a 4000 × 3000 photo was shrunk to 1600 × 1200 and 158 KB in under 0.1 s and shown on the occasion page.
Screenshots: [B4](design/implemented/2026-12-02-admin-b4.png), [Skift](design/implemented/2026-12-02-admin-b4-skift.png), [B5 with a new photo](design/implemented/2026-12-02-admin-b5-photo.png), [new occasion](design/implemented/2026-12-02-admin-b5-new.png), [the shop with the uploaded photo](design/implemented/2026-12-02-admin-shop-bisaettelse.png).

### DD-53 Levering og kapacitet as built from B6 (proposals marked)
Date: 2026-12-02 · Principles: DD-23 (hers to change), DD-43 (limits by kind), DD-49 (nothing guessed), DD-50 (type by role) · Evidence grade: C (Polaris settings page)
Decision: B6 as drawn (frame 110:104): the fee, the delivery days as seven buttons (Ink when on), the postcodes as Linen chips with "+ 11 flere" and "+ Tilføj", the closed days as ranges ("Tors. 24.–lør. 26. december") with "Fjern" and "+ Tilføj lukket dag", one "Gem" for everything. B6's single "Ordrer pr. dag (højst)" predates DD-43, so it is three fields: "Leveringer pr. dag", "Bisættelser pr. dag", "Afhentninger pr. time", each with a line saying what it counts. Saving a closed day that already has orders does not cancel them; the confirmation names the day and asks her to call the customers.
**Proposals for Felix (not in the frame); Felix, 2 Dec: the postcode handling stays as built, and the day before gets its own cut-off (below):**
- "Levering samme dag" as a switch; the time field shows only when it is on. Since the owner's answers of 27 Nov there is no same-day ordering, stored as a cut-off of 00:00; "Bestil senest kl. 00.00" would have to be guessed.
- "Kort til buketten" (the card price) under the fee, and "Åbningstider i butikken" (a day per row, opens and closes, empty = closed) after the delivery days: the spec lists both as hers to change, and the opening hours decide the pickup slots.
- Removing a postcode: "+ 11 flere" shows all chips with a × each ("Tryk × for at fjerne"); "+ Tilføj" opens postcode and town in a row.
- Adding a closed day: "Fra" and "Til (valgfri)" dates; a range is stored as its days and shown as one range again.
- "Log ud" from the frame's header lives under "Mere" (DD-46).
**Changed (Felix, 2 Dec):** with no same-day ordering, an order placed at 23:50 could still be for the next morning, before she has opened. Orders for the next day now close at **18:00 the day before** ("Bestil senest kl. (dagen før)" in B6, shown while same-day is off; the shop says "Bestil senest kl. 18 dagen før, du ønsker levering."). After 18:00 the first date is the day after tomorrow. Rejected: a lead time in hours (harder to say in one sentence to a customer); 16:00 (customers lose the late afternoon) and 20:00 (she may not see the last orders before morning).
Rejected: saving each field on its own (closing days would reach the shop while she is still typing the rest); refusing to close a day with orders (she may need to close because she is ill; the orders are hers to handle).
Test: owner walkthrough: close Christmas, add a postcode, change the funeral limit, without help. Scripted run at 390 px: closing 24–26 Dec and 1 Jan removed them from the shop's dates; the local test order on 24 Dec was reported; removing them brought the dates back.
Screenshots: [B6](design/implemented/2026-12-02-admin-b6.png), [editing](design/implemented/2026-12-02-admin-b6-edit.png), [saved with a warning](design/implemented/2026-12-02-admin-b6-saved.png).
**Approved 4 Dec (Felix):** the remaining proposals (the same-day switch, the card price and opening-hours fields, removing and adding postcodes, closed days as "Fra" and "Til"). Which days are closed, and whether that should change on its own, is a question for the owner on 7 Dec.

### DD-54 The morning sheet and the pickup reminder (proposals for Felix)
**Corrected the same day (2 Dec): this entry was wrong.** Felix's v2 already has frames for both, P2 (the morning sheet, drawn for A4) and E1 (the pickup reminder), and E2 (the monthly sales email that replaced the Salg screen B7); I did not look before building. Rebuilt to the frames: E1 word for word (greeting by first name, the bouquet, "Hent den her", the ring-back line, number and amount); P2's content and order on the 80 mm receipt (the day, "N ordrer: X levering, Y afhentning · Printet kl. …", deliveries by postcode with address, "SENEST KL." and "Ikke hjemme", pickups by time with name and phone, a box to tick each, the card-text line); E2 as drawn, with "N solgt i butikken" added only when there were counter sales (proposal: the frame has no place for them). Left from the first version: nothing but the black header on the slips. One difference raised, not changed: P2 says "kl. 7:00", the design's schedule says about 06:30. And in "Mere", a line says sales come by email on the 1st (proposal), as the Salg link is gone. **Felix, 2 Dec: approved** ("N solgt i butikken" in E2 and the line in "Mere"). The print time stays at about 06:30 (design decision 10) until Felix says otherwise.
Original entry (kept, superseded):
Date: 2026-12-02 · Principles: DD-16 (the slip on the pinboard), DD-18 (pickup reminder), P1 (her day needs no screen) · Evidence grade: C (Felix's slip as the model; no frame exists for either)
Decision, proposed: **the morning sheet** printed at about 06:30 is drawn like the slips (576 px PNG, Inter, black on white): a black header with "DAGENS ORDRER", the day, and the counts by kind as on I dag; then one block per order, deliveries first and pickups by hour, each with when (Levering, Bisættelse, kl. 14–15), the name as on I dag (recipient for a delivery, buyer for a pickup), the bouquets and where (postcode and town, or Butikken), with the number on the right. It lists, it does not replace the slips. **The pickup reminder** email, sent once on the morning of a paid web pickup: "Din buket er klar i dag kl. 14–15", the shop's address, the order number, "Kan du ikke nå det? Ring til …". Phone orders get none (she spoke to the customer and has no email). Sold out is cleared by the same morning job (Felix, 2 Dec, DD-52).
Rejected: the slips again in the morning (the fallback "Print dagens sedler" already does that, by hand, when the printer was off); a reminder by SMS (a supplier and a cost, DD-20).
Test: the owner reads the morning sheet in the walkthrough; whether a customer who gets the reminder comes in the slot is seen in her first weeks.
Screenshot: [morning sheet](design/implemented/2026-12-02-printer-morning-sheet.png).

### DD-55 No "Glemt adgangskoden?" link on the sign-in screen
Date: 2026-12-04 · Principles: P9 (security), DD-41 (the passkey is the way in) · Evidence grade: B (OWASP Forgot Password Cheat Sheet: a reset by email is only as strong as the mailbox; NIST SP 800-63B on recovery)
Decision (Felix, 4 Dec, option a of three raised on 30 Nov): B1's "Glemt adgangskoden?" link is not built. The passkey (Face ID) is the everyday way in; a forgotten password is reset by whoever looks after the site with `npm run owner:create -w backend`, written into the hand-over sheet. One owner account makes this a rare, human step rather than a flow anyone on the internet can start.
Rejected: (b) a reset by email that also requires a passkey on a device already signed in (safer, but one more flow to build and explain for an event expected perhaps once); (c) a reset by email only (makes her mailbox the only key, which undoes the second factor of DD-41).
Differs from Felix's frame B1, which draws the link; the frame is kept as drawn.
Test: in the owner walkthrough, ask what she would do if she forgot the password; the answer should be "Face ID" or "call".

### DD-56 The hero follows "Månedens buket"
Date: 2026-12-04 · Principles: DD-23 (hers to change), DD-04 (the featured bouquet), CLAUDE.md override 4 (no stock photos at launch) · Evidence grade: C (Felix's call; product-led heroes are common in the competitor analysis, but the choice is not tested)
Decision (Felix, 4 Dec): the front page hero shows the main photo of the featured bouquet, cropped automatically to the hero (centred cover crop, as before), so her one choice with "Skift" drives both the hero and Månedens buket below it. With no bouquet or no photo, the hero shows the photo of Nikita in front of her shop (option b). In production builds the stock stand-ins never show; a bouquet without a photo shows "Foto kommer". Change: [hero-from-featured](../openspec/changes/archive/2026-12-04-hero-from-featured/proposal.md).
Rejected: (a) no hero when there is no photo (Claude's recommendation, as the Nikita photo is also under "Besøg Nikita"); (c) a brand panel with the logo; a separate front-page photo in the back office (a second thing to keep in step); a focal-point setting (a tool to learn).
Test: after photo day, does the centred crop keep her bouquets whole? In the usability test, does anyone read the hero as a different bouquet from Månedens buket?
Screenshots: [with a bouquet photo](design/implemented/2026-12-04-hero-featured-photo.png), [Nikita fallback](design/implemented/2026-12-04-hero-nikita-fallback.png).
*Amended 9 Dec by DD-67:* the hero now shows the featured bouquet's own Forside photo when she adds one, then its Mellem photo, then Nikita. This is not the "separate front-page photo" rejected above: it belongs to the bouquet, so "Skift" still drives the hero. The centred crop was checked on 9 Dec and cuts the bouquet at 1280 px (DD-67, open question).

### DD-57 Terms and privacy as whole documents with "Det vigtigste" first
Date: 2026-12-05 · Principles: P12 (legal clarity is part of the UX), DD-50 (type by role), DD-52 (the Linen panel) · Evidence grade: B (Nielsen Norman Group on contents lists for long reference pages; gov.uk's pattern; forbrugeraftaleloven and GDPR art. 12–13 on what must be said)
Decision (Felix, 5 Dec, option 1 of four): `/handelsbetingelser` and `/privatlivspolitik` are one open page each: page heading, "Gælder fra", a Linen box "Det vigtigste" with the three facts people look for (prices incl. moms, no withdrawal for fresh flowers, call if something is wrong), "Indhold" with jump links, then the sections. Facts that change (fee, card price, delivery days, cut-off, opening hours, contact details, CVR) are read from her settings. Cookies are a section of the privacy policy (nothing needs consent). The same key-terms sentences end the confirmation email ("Godt at vide"), so the customer keeps them. Change: [legal-and-help-pages](../openspec/changes/archive/2026-12-06-legal-and-help-pages/proposal.md).
Rejected: folded sections (hide what a hesitating buyer looks for); a short summary with a PDF behind it (two versions drift; PDFs are poor on phones); template text (why nobody reads terms).
Why design pages few people read (Felix asked for the argument): the few who open them do so at a decisive moment, before paying or when something went wrong, and the law requires the facts before purchase.
Test: in the usability test, can a person find within a minute whether they can get their money back, and who to call?
Screenshots: [terms](design/implemented/2026-12-05-terms.png), [privacy](design/implemented/2026-12-05-privacy.png), [email](design/implemented/2026-12-05-confirmation-email-key-terms.png).

### DD-58 A help page whose questions narrow as you type
Date: 2026-12-05 · Principles: Nielsen heuristic 2 (match the user's language), heuristic 10 (help), P1 (phone first) · Evidence grade: C (Felix's idea; NN/g: site search pays off on large sites, a clear list on small ones; help-centre pattern)
Decision (Felix, 5 Dec): `/hjaelp` with the most asked questions; a field "Søg i spørgsmålene" narrows them as she types, also on other words for the same thing (for example "penge tilbage" finds withdrawal, complaints and cancellations); when nothing matches it says so and gives Nikita's phone. Felix's reason: "the everyday person cannot be counted on knowing ctrl f", and phones have no Ctrl+F at all. A "Hjælp" link sits in the footer before the two legal links. Each topic stays whole on its own page: the help answers link into the documents, which remain the contract.
**Proposals for Felix (not decided by him):** questions as rows that open and close, with a chevron (DD-49), "Mest spurgt" (four) open at the top and the topic groups closed below; the field hidden when scripts do not run, so the full list shows; the browser's blue clear button removed.
Rejected: a search engine with a results page (on fifteen questions it mostly answers "0 results"); replacing the terms with the help page (the contract must exist as one text).
Until Monday the questions are the ones the documents answer; the real ones come from what customers ask Nikita on Facebook and Instagram.
Test: in the usability test, give the task "find out if you can get your money back" and watch whether people type, scroll or give up.
Screenshots: [help](design/implemented/2026-12-05-help.png), [filtered](design/implemented/2026-12-05-help-filter.png), [no match](design/implemented/2026-12-05-help-no-match.png).


### DD-59 Front page V0.4: 4:5 photos, the recommendation under its photo, the visit facts as rows
Date: 2026-12-06 · Principles: P7 (images without jumps), P10 (one source for the shop's facts), DD-37 (grouping by proximity), DD-50 (type by role) · Evidence grade: C (Felix's frame S1 v0.4; NN/g on proximity)
Decision (Felix, frame drawn 5 Dec, approved 6 Dec): the hero and the occasion cards become 4:5, the shape of the bouquet photos, instead of 6:5 and 5:7. "Månedens buket", the bouquet's name and "Se fra" sit directly under the hero photo, which is that bouquet's photo (DD-56); the shop sentence follows as a quiet 14 px Sand line closed by a Linen line. The sentence stays the page's only h1 for search engines; it comes after the group in the source too, so screen readers hear the order the eye sees (WCAG 1.3.2). The label "Månedens buket" is 14 px Ink in regular, as drawn, not the uppercase Sand label built from v2. In "Besøg Nikita" the address, phone and opening hours become rows like the footer's (48 px, icon left, Linen lines); the phone number leaves the story text; the opening hours get a clock icon (Phosphor Light, like the rest).
Rejected: keeping the sentence first in the source and moving it down with CSS (reading order differs from the visual order); the phone number in the running text (hard to tap, and the only fact not on a row).
Test: in the usability test, ask "Hvornår har butikken åbent, og hvordan ringer du til hende?" from the front page, and watch whether people find the rows without scrolling back.
Screenshot: [front page](design/implemented/2026-12-06-front-page.png).

### DD-60 The footer from 600 px keeps its line
Date: 2026-12-06 · Principles: DD-36 (the footer splits from tablet up), DD-37 (grouping by proximity) · Evidence grade: C (Felix's frame "Footer C fra 600 px")
Decision (Felix, 5–6 Dec): from 600 px the logo is as tall as the Kontakt block beside it, and the CVR, the links and secure payment run across the full width under one Linen line. Felix asked to keep the line when an earlier version of the frame had dropped it. The payment's own line goes, so there is one line, not two. Found when built: at 600 px a logo of the frame's size pushed the email address onto two lines, so below about 680 px the logo is capped at 36 % of the screen width (a size adjustment, allowed by the rule for Felix's frames).
Test: checked at 600, 768 and 1280 px; the phone footer (<600 px) is unchanged.
Screenshots: [768 px](design/implemented/2026-12-06-footer-768.png), [600 px](design/implemented/2026-12-06-footer-600.png).
*Reversed 9 Dec (Felix):* "the footer is unstructured". Back to the DD-36 footer as before 6 Dec: CVR and the links under Kontakt in the right column, payment across under its own line. The only change: the logo fills the space beside the information, as tall as the whole right column (338 px at 1280), still capped at 36 % of the screen so the email address keeps its line at 600 px. Screenshots: [1280 px](design/implemented/2026-12-09-footer-1280.png), [600 px](design/implemented/2026-12-09-footer-600.png).

### DD-61 The size line shows only her size text
Date: 2026-12-06 · Principles: DD-50 (type by role), heuristic 8 (aesthetic and minimalist design) · Evidence grade: C (Felix's frame S4 v0.4)
Decision (Felix, 5 Dec): under the three size buttons the line reads only the owner's size text ("ca. 45 cm høj, 15–20 stilke"), not "Mellem: …". The chosen button already says which size it is. Nikita's real texts come after Monday; today's seed says "Mellem buket".
Screenshot: [size line](design/implemented/2026-12-06-size-line.png).

### DD-62 A calendar in the brand's look for "Anden dato"
Date: 2026-12-06 · Principles: P2 (only real dates), P9 (never colour alone), P10 (facts from the settings), P1 (phone first) · Evidence grade: C (Felix's frame S4-kalender; the WAI-ARIA date picker dialog pattern for keyboard and screen reader)
Decision (Felix, 5 Dec): "Anden dato" opens a calendar 8 px under the day row, over the content below: "Vælg dag" with a close button, month arrows (44 px, Sand border), the weekday row, then the month. Days that cannot be chosen are struck through and faded, not removed, so the month keeps its shape and the visitor sees that Sundays and closed days exist; today is underlined; the chosen day is Ink. The note under it reads the delivery days from the settings ("Vi leverer mandag til lørdag. Overstregede dage kan ikke vælges."); for pickup it reads the opening days ("Butikken har åbent …"), which is my wording, a proposal for Felix. It replaces the phone's own list, which could not say why a day was missing. Built in the repo (a 6×7 grid), not with a date-picker library, so no new dependency. Keyboard: arrows by day and week, Page Up/Down by month, Enter chooses, Escape closes, focus returns to "Anden dato".
Rejected: `<input type="date">` (cannot strike out days or carry the note, looks different on every phone); an inline panel that pushes the slots and the button down (not what Felix drew).
Test: e2e by keyboard; VoiceOver by hand (Felix); in the usability test, the task "bestil til torsdag i næste uge".
Screenshot: [calendar](design/implemented/2026-12-06-calendar.png).

### DD-63 Help page V0.4: only the first answer open
Date: 2026-12-06 · Principles: DD-58 (the help page), DD-49 (rows that show they open) · Evidence grade: C (NN/g on accordions: open content makes a long page, one open row shows how the rest work)
Decision: under "Mest spurgt" only the first answer stands open; the others are closed rows. This was marked FORSLAG on frame S11, and Felix approved the frames as drawn on 6 Dec. While filtering, every match stands open (S11b); the no-match box is Linen with its first line in semibold (S11c). The terms and the privacy policy number their contents links and sections in the text ("1. Sælger"), so a link and its section show the same number (S9, S10).
Test: the usability task from DD-58; watch whether people open the closed rows.
Screenshots: [help](design/implemented/2026-12-06-help.png), [filtered](design/implemented/2026-12-06-help-filter.png), [no match](design/implemented/2026-12-06-help-no-match.png), [terms](design/implemented/2026-12-06-terms.png), [privacy](design/implemented/2026-12-06-privacy.png).

### DD-64 Desktop: the classic product page, and four cards on a row (change of mind from DD-29 and DD-31)
Date: 2026-12-06 · Principles: P1 (phone first, desktop not neglected, DD-28), P7 (photos without jumps) · Evidence grade: C (the common e-commerce product page: photo left, buy box right; Felix's frames v0.5)
Decision (Felix, 6 Dec): from 1024 px the occasion page is split: the photo takes 7 of 12 columns on the left (648 px at 1280), the name, sizes, delivery and "Læg i kurven" take 5 on the right (456 px), and the photo stays under the navbar while the choices scroll. The occasion cards on the front page and on `/anledninger` go to four on a row, 3 columns each. Felix's words: "the image is just too big compared to the other options we can have". Below 1024 px nothing changes.
This changes earlier decisions, and they are left as they were: DD-29 (two columns from 600 px) was rejected on 27 Nov, and DD-31 kept the live single column and noted the oversized desktop photo as a known issue, to be judged in the laptop test. The difference now: the split starts at 1024 px, not 600, so tablets keep the phone's order; and the 4:5 photos (DD-59) made the full-width photo taller than ever (about 1130 × 1410 px).
Rejected: half and half (a smaller photo and a form wider than it needs); the 7/5 split with the photo scrolling away; splitting the front-page hero as well (Felix chose the product page and the card grids only).
Test: the laptop session in the usability test (8–9 Dec): choose a bouquet and reach "Læg i kurven" without scrolling back to the photo.
Frames: Figma page 110:87, "S4 Anledning desktop 1280 v0.5" and "S1 + S3 kort desktop 1280 v0.5". Screenshots: [occasion page](design/implemented/2026-12-06-occasion-1280.png), [cards](design/implemented/2026-12-06-cards-1280.png).
*Note 9 Dec (DD-67):* the sticky photo now swaps with the chosen size; all three are 4:5, so the column does not move.

### DD-65 Several photos per bouquet: deferred
Date: 2026-12-06 · Principles: P1 (phone first), heuristic 8 (aesthetic and minimalist design), DD-49 (nothing guessed) · Evidence grade: C (explored with Felix; common product-gallery patterns)
Decision (Felix, 6 Dec): the occasion page keeps one photo for now. The back office already stores more photos per bouquet with a role (main, size, detail) and an order, but the shop shows only the main one.
Explored and said no to, for now: on desktop, a grid of photos in the photo column (all visible, scroll) or a large photo with thumbnails, either below or at the side; on the phone, swiping with "1/3", stacked photos, or thumbnails. Recommended if it comes back: the grid on desktop and swiping on the phone, because with one photo the grid looks like today's page, and swiping is what phone users expect. Thumbnails suit shops with many photos per product, which a florist rarely has.
Why not now: it only pays off with two or three photos per bouquet, and we do not know that Nikita will take them. Hand-over is on 9 Dec. Nothing is lost: extra photos she uploads stay stored and can be shown later without changing the back office.
Revisit when: the photo day gives several photos per bouquet (the optional hand and close-up shots in the [photo day questions](research/2026-12-07-photo-day-questions.md)), or the usability test shows people asking how big a bouquet is.
*Note 9 Dec (DD-67):* one photo per size is not the gallery deferred here. The page still shows one photo at a time, the one for the chosen size, so the deferral stands.

### DD-66 A light content security policy, without nonces
Date: 2026-12-08 · Principles: *opinion* (security hygiene, not a design principle); Next.js 16 guide "Content Security Policy", section "Without Nonces" · Evidence grade: B (the framework's own guide; OWASP: CSP is a second line of defence behind output escaping)
Problem: the shop's first line against cross-site scripting (XSS) is already in place: React escapes everything it shows, the JSON-LD escapes `<`, the emails escape the customer's wishes, uploads are images only. But if one of those ever slips (a future `dangerouslySetInnerHTML`, a package with a hole), nothing stops an injected script from loading code from elsewhere, framing the shop or posting a form to another site. The back office handles customers' names, addresses and phone numbers.
Decision (Felix, 8 Dec: "i think we do light csp"): every page gets `Content-Security-Policy` from `next.config.ts`: scripts, styles, images, fonts, connections and frames only from the shop's own address; no plugins (`object-src 'none'`); forms only to the shop; only the shop may frame its pages. Inline scripts stay allowed (`'unsafe-inline'`), because Next puts its start-up data inline. The backend sends a stricter policy of its own (`default-src 'none'`), because it answers JSON and the slip page, never scripts. Plus `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` and, outside development, HSTS.
Rejected: **a strict policy with nonces** (a fresh random value on every answer, so only the shop's own inline scripts run). Next's guide says it makes every page render on demand and cannot be used with partial prerendering, which the shop relies on for fast pages; the cost is speed for every visitor, the gain is protection against a hole we have not got. **No policy**: costs nothing to add, and the headers are what a reviewer checks first. **`frame-ancestors 'none'`**: would break printing the slip, which loads in a hidden frame of the back office.
Success: no page breaks under its own policy, checked by `e2e/security.spec.ts` (nine pages, fails on any violation the browser reports) and the phone-order test, which loads the slip in a frame. After launch: securityheaders.com gives the live address an A or better.
Process note: [2026-12-08-light-csp](process/2026-12-08-light-csp.md).

### DD-67 One photo per size on a warm ground
Date: 2026-12-09 · Principles: P6 (the photos are the product: show the size, one look across the range), P7 (no layout shift), P9 (reduced motion), DD-07 (one icon family) · Evidence grade: C (Baymard on size from images; the ground colour and the template are *opinion*, untested)
Problem: the first test batch of Nikita's photos (8–9 Dec) showed four things the shop could not handle. A customer choosing Stor saw the same photo as for Lille, though 42 % of shoppers try to judge size from the images (P6, Baymard). The hero was cropped out of the product photo, and a product cutout makes a poor wide hero. Her raw photos had uneven, lemon-yellow backgrounds that fight the earthy palette. And a bouquet with no photo ran the skeleton wave forever, which reads as "still loading" (DD-26's admitted trade-off).
Decision (Felix, 8–9 Dec):
- **One photo per size.** Each bouquet has a Lille, Mellem and Stor photo; the occasion page and the cart line show the chosen size's photo, and a size without one shows Mellem's. Cards show Mellem ("mellem, not the smallest"), the size the page opens on.
- **Cutouts on one ground at a fixed scale.** The bouquet is held in a hand, the arm leaving the frame, cut out and placed at 100 % in the Figma template "SKABELON · Produktfoto 1600×2000" on gradient F (#E3D3BD → #CBB597). Same camera mark, same focal length, never scaled, so small looks small and the hand is the measuring stick. Felix makes the cutouts as a service after hand-over (she will not learn masking, and edges are where a sloppy cutout shows).
- **A Forside photo per bouquet** for the hero, then Mellem, then Nikita (amends DD-56).
- **`--photo-ground`**, one role token holding gradient F, behind every photo area, so a loading frame already wears the photo's own colour. Not a palette colour: the 60/30/10 split is unchanged.
- **"Foto kommer", variant B:** a Phosphor Light tulip in Sand above "Foto kommer" in Ink, centred, standing still. The wave runs only while a photo is on its way.
- **Four slots in the back office:** Mellem, Lille, Stor, Forside, in that order (Mellem shows everywhere; *opinion* on the order, Polaris media-slot pattern).
Rejected:
- **Grounds:** 0, Paper → Linen (today's, pink-grey and cold against the warm palette); A, B and C, Paper mixed with Sand (Felix: "one of the colors is literally our main background", so the photo does not read as its own surface); D, Paper + 20–40 % Sand (greys out to taupe, Felix's least favourite); E, oat (#ECE3D7 → #DCCCB8; warm, but a weaker accent than F).
- **No cutouts, crop inside a kraft backdrop** (Claude's suggestion, 8 Dec): it has charm and is all her own, but uneven shadows look unprofessional, and she cares that every flower shows.
- **"Foto kommer" A** (text only: can look like a gap in the grid) and **C** (the ginkgo leaf: breaks the brand rule that the leaf alone is only the favicon).
- **Keeping the Linen frame:** every F photo would flash pink-grey first.
- **Fitting each bouquet to 70–75 % of the frame** (Claude's first advice, corrected the same day): it makes small and large look the same size, the opposite of the goal.
Contrast: Ink on the ground passes everywhere (9.7:1 top, 7.2:1 bottom); Sand passes at the top and middle (3.8 and 3.3:1, the 3:1 rule for interface parts) but not at the bottom (2.8:1), so the icon stays centred ([contrast table](../ref/brand/contrast.md)).
Success: in the usability test, people estimate the size of Lille and Stor from the photos within one size (P6's own check); nobody waits for a photo that is not coming (DD-26's test); the six occasions read as one collection in a side-by-side screenshot.
Test: the three checks above, plus the question whether the kraft ground looks professional next to the Paper page.
Open (raised with Felix, 9 Dec): the hero keeps DD-56's centred cover crop. On the phone the 4:5 shelf photo shows whole; at 1280 px the band is about 3.5:1 (1280 × 364), and only the middle strip of the bouquet remains. Options: a hero photo shot or cropped wide for desktop, a taller desktop band, or a crop anchored higher. Felix decides. Screenshots: [1280](design/implemented/2026-12-09-hero-photo-1280.png), [390](design/implemented/2026-12-09-hero-photo-390.png). *Settled 10 Dec by DD-69.*
Change: [photo-direction](../openspec/changes/photo-direction/proposal.md). Process note: [2026-12-09-photo-direction](process/2026-12-09-photo-direction.md). Figma: page 110:87, section "V0.6 · Udkast: egne baggrunde" (grounds 0–F, the template, "Foto kommer" A/B/C).

### DD-68 Brand guide 1.1: the guide follows the decisions, the site follows the guide
Date: 2026-12-09 · Principles: P9 (contrast), P11 (one consistent brand), CLAUDE.md "One type scale, roles not sizes" · Evidence grade: A for the contrast fix (WCAG 2.1 1.4.3), C for the rest (consistency)
Problem: an audit on 9 Dec (every visible text on ten storefront pages at 390 and 1280 px, plus the CSS) found the site and the brand guide apart in two ways. Some places broke the guide with no decision behind them (drift). Others followed later decisions of Felix's that the guide never caught up with, so the guide no longer described the shop.
Decision (Felix, 9 Dec: "go ahead with the fixes and update the guide, prices ink"):
- **Fixed in the site:** the "Ret" link on the Linen postcode box in checkout was Sand (3.8:1, fails AA), now Ink; the totals in cart and checkout from 18 px to the lead role (20 px); the basket badge from 11 px to 14 px in a 20 px circle; "Levering" (cart) and "Din ordre" (checkout) from 16 px Inter to the section role in Ancizar, like checkout's other sections; "Læs handelsbetingelserne" out of the 14 px small print onto its own line at body size; ten line heights onto the two tokens; the back office's four focus outlines to the two-tone `--focus-ring`; two raw px sizes to tokens.
- **Prices in Ink on cards** (Felix): DD-24 already said prices stay Ink; the card had them as Sand supporting text.
- **Guide 1.1:** Ink buttons (DD-24), secondary 1 px Ink border, cards without border, Ancizar Bold headings, the 40 px front-page heading not in use (DD-38), panels without an edge, totals in the lead role, prices Ink. Version 1.0 is kept in `ref/brand/versions/`.
Rejected: changing the site back to guide 1.0 (Sand buttons, bordered cards): those were Felix's later choices, not drift.
Still open for Felix: the front page's section headings ("Hvad betyder blomsterne for dig?", "Besøg Nikita") are 20 px on the phone, the lead size, not the 24 px section role; they follow the V0.4 frame. The brand board still shows 1.0.
Test: the audit script re-run finds no contrast failure, no size off the scale and no heading outside Ancizar except the front page's h1 (DD-38). Process note: [2026-12-09-brand-adherence](process/2026-12-09-brand-adherence.md).

### DD-69 Desktop: the hero splits, a square photo beside Månedens buket (change of mind from DD-64)
Date: 2026-12-10 · Principles: P6 (the photo is the product: show the whole bouquet), DD-64 (the same 7/5 split as the occasion page), DD-38 (the recommendation under, now beside, its own photo) · Evidence grade: C (the common split hero; Felix's Figma frame)
Problem: the desktop hero was a band about 3.5:1 (1280 × 364), cropped from the middle of the 4:5 Forside photo, so only a strip of the bouquet showed (DD-67's open question, checked 9 Dec). Even a landscape photo lost the top and bottom of the bouquet.
Decision (Felix, 9–10 Dec): from 1024 px the hero and Månedens buket share one grid: the photo in 7 of 12 columns, Månedens buket (label, name, "Se fra", the shop line) in 5, centred against it. The photo is square, cropped from the middle of the same 4:5 Forside photo, so the whole photo, the name and the button fit a 1280 × 800 screen. Below 1024 px nothing changes (phone 4:5, tablet band).
Changed during the design: the first frame used the full 4:5 photo (648 × 810); Felix found too much empty space beside it, and its bottom fell under the fold. Square fixed both.
Rejected: a second, wide Forside photo for desktop (a fifth photo slot for her); a shooting rule only (the bouquet smaller on the phone); a taller band (reverses Felix's 27 Nov call). This revisits the "photo 7 + recommendation 5" hero rejected with DD-29 on 27 Nov and left out of DD-64.
Rule for the photo: a Forside photo has the bouquet in the middle, because the desktop takes its square middle (brand guide, imagery).
Test: the laptop task in the usability test: "Find this month's bouquet and its price."
Frames: Figma page 110:87, "S1 Forside desktop 1280 v0.6 FORSLAG / delt hero". Screenshots: [1280](design/implemented/2026-12-10-hero-split-1280.png), [1024](design/implemented/2026-12-10-hero-split-1024.png), [390, unchanged](design/implemented/2026-12-10-hero-split-390.png).


### DD-70 Fixes from the agent walkthroughs: full days struck out, "Ret" edits the line, focus follows the user
Date: 2026-12-10 · Principles: P3 (no surprise at the end: the day is checked before checkout), P9 (focus visible on every ground, WCAG 2.4.7 and 2.4.11), DD-24 (Ink buttons) · Evidence grade: A for focus (WCAG 2.1, 2.2), B for the calendar (Baymard: unavailable dates shown as unavailable in the date picker), C for the "Ret" label
Problem: five agent walkthroughs on 10 Dec ([report](research/2026-12-10-agent-walkthroughs/README.md)) hit technical bumps, the "quantity test" kind (Felix, 10 Dec): Saturday was offered in the calendar and refused only at checkout (A2); "Ret" in the cart opened an empty occasion page and adding again made a second line (A3); the focus ring was invisible on the Ink "Gå til betaling" button, because its outer ring was Ink on Ink; after a page change, a screen reader stayed at the old position; opening the card field left focus on the button.
Decision (Felix, 10 Dec: "you can also make the immediate fixes"):
- **Full days are struck out** in the calendar and the quick choices, the same way as closed days, from a new `GET /delivery/full-days`. Funeral orders count against their own limit. The checkout error now points back to the cart.
- **"Ret" opens the line filled in** (size, card, wish, delivery, day); the button reads **"Gem ændringen"** and replaces the line instead of adding one. *Proposal for Felix:* the label wording (Danish verb + object, like "Læg i kurven"; Baymard: an edit should say it saves, not adds).
- **Focus ring swapped:** a Paper gap inside an Ink outer ring, so it shows on Ink buttons as well as on Paper and Linen. Brand guide 1.2; 1.1 is kept in `ref/brand/versions/`.
- **Focus follows the user:** after a page change, focus moves to the main content (NN/g, WAI single-page-app pattern); "Tilføj et kort" and "Tilføj et ønske" move focus into the field they open, and "Fjern" moves it back.
Not fixed in code (left for Felix or settings): Stripe's business name (A1, dashboard setting), MobilePay (A4), listing the delivery area (A5), opening hours in the footer (A6, Felix's footer), arrow keys in choice groups.
Test: Playwright run of each case (full day struck, edit saves one line, focus on `#indhold`, ring visible on the Ink button); the usability test's task with a card and an edit from the cart.
Process note: [2026-12-10-walkthrough-fixes](process/2026-12-10-walkthrough-fixes.md).

### DD-71 Review 10 Dec: legal and help pages fixed on wide screens, hero 16:10, favicon on Sand, the owner's draft photo as stand-in
Date: 2026-12-10 · Principles: P1 (mobile first, not mobile only), P6 (the photo is the product), P9 (contrast), P11 (one brand) · Evidence grade: A for the layout bug (measured), C for the rest (Felix's calls)
Problem: Felix found the legal and help pages "broken on desktop". Measured: their reading width shrank as the window grew (576 px of text at 1024, 488 at 1280, 256 at 1512, none at 1920), because the cap sat on the page including its padding, and the padding grows with the window. The favicon's fine Sand lines vanished on a light browser tab. The site still showed three stock pictures that look like a competitor's.
Decision (Felix, 10 Dec):
- **Legal and help pages:** the page spans the grid like every other page; only the text keeps the reading width (`--measure`, 576 px). The left edge lines up with the navbar at every width. Bug fix, no new layout. (Whether to use the empty right half, for example the contents beside the text, is open.)
- **Desktop hero 16:10** instead of square (DD-69): "closer to 16:10", so the photo reads like a screen. The Nikita fallback photo keeps her face in the crop (focal point 50 % 20 %).
- **Favicon:** the same leaf, Paper on a Sand circle (a colour swap, allowed by the logo rules). Felix: "we don't change the favicon to something new, it will be the leaf like the brand guide states". Brand guide 1.3.
- **Stand-ins:** the three stock pictures are deleted; Nikita's own draft cutout (photo-direction) stands in for every occasion. Still never on a production build, because it is one bouquet for six occasions.
Rejected: Nikita's photo as favicon (unreadable at 16 px; the guide keeps the leaf); centring the legal pages without Felix's call.
Audit of the other pages at 1280 px: cart and checkout stretch to the full 1128 px grid, which DD-31 accepted on 27 Nov as Felix's live design; the order confirmation and the empty cart do the same. Raised with Felix, not changed. The back office is a centred phone column with a full-width tab bar.
Test: re-measured at 768, 1024, 1280, 1512 and 1920 px; e2e passes. Laptop task in the usability test.

### DD-72 Hardening 10 Dec: the footer starts below the fold; placeholder text at full Paper
Date: 2026-12-10 · Principles: P9 (contrast), P11 (one brand); Core Web Vitals for the shift · Evidence grade: A (measured with Lighthouse and axe) · **Status: proposal for Felix**, reversible in one line
Problem: Lighthouse on a phone measured layout shift 0.27 on the occasion page and 0.18 on checkout (Google's "poor" line is 0.25, "good" 0.1). Both shifts were the footer: the pages stream their content in after the first paint, and the footer, already on screen under a short skeleton, jumped down when the content arrived. Separately, the footer's "(følger)" placeholders were Paper at 85 % opacity on Sand: 4.17:1, under AA's 4.5:1.
Decision:
- **The content area is at least one screen tall** (`#indhold { min-height: calc(100svh - 72px) }`), so the footer starts below the fold and has nothing to jump from. Visible effect: on short pages (404, empty cart, order not found) the footer now sits at the bottom of the screen instead of right under the text. This is the common "footer at the bottom" pattern; it is a proposal because it changes how short pages look.
- **Placeholders at full Paper**, still italic. Follows the brand rule "text on Sand is Paper"; no variant needed.
Result: layout shift 0.000 on home, occasion, cart and checkout; Lighthouse accessibility 100 on all four; axe 0 violations on 11 pages at 390 and 1280 px.
Rejected: a taller skeleton per page (has to be kept in step with each page's real height, and checkout has none because the cart lives in the browser); doing nothing (a poor shift score is a search-ranking signal, and a jumping footer is what a thumb hits by mistake).
Test: Felix looks at a short page (empty cart) on the phone and decides; Lighthouse again on the Vercel preview.

### DD-73 Custom amount: "Eget beløb" in the shop and on the till
Date: 2026-12-10 · Principles: P3 (no surprise costs: the amount is on the button and the summary before paying), P6 (the photo follows the size), P9 (errors in words, next to the field); the need itself is Felix's research, not a principle · Evidence grade: B for the need (Felix's finding of 11 Nov: the customer names an occasion and a budget), C for the look · **Status: built as a proposal until Felix's Figma frame (task 1.1)**
Problem: the shop and the till offer only Lille, Mellem and Stor. A customer who wants to spend 425 kr., or 800 kr. on a funeral, picks a size that does not match, or rings Nikita. The lo-fi back office had "Kunden må skrive eget beløb" with a minimum, but it was never built.
Decision (Felix, 10 Dec: "the custom amount will be pos and shop, the minimum takes reference to the occasions lille price, the default so medium"; no special capacity rule: "peoples own logic equals out since they have to pay and cant just reserve"):
- **A fourth choice, "Eget beløb", under the three sizes**, full width, with "Fra 300 kr." (the occasion's Lille price) where the sizes show their price. One radio group, so keyboard and screen readers work as before.
- **A field "Beløb i kroner"**, numeric keyboard, prefilled with Mellem's price, "Mindst 300 kr." under it in the meta role. Whole kroner only; the ceiling is 5.000 kr. (proposal).
- **Out of range:** "Skriv et helt beløb fra 300 kr. til 5.000 kr." in the error colour once the field is left, and the add button (or "Registrér salg" / "Videre" on the till) stays disabled. The server checks the same bounds, whatever the browser sends.
- **Everywhere else** the line reads "Eget beløb" with its amount: the size line under the button, the cart, checkout, Stripe, the emails, the slip ("FØDSELSDAG · EGET BELØB 425 KR."), the morning sheet, the back office ("buket til 425 kr.") and the monthly email (its own row).
- **Photo:** Mellem's, since that is where the amount starts.
- **If Nikita raises Lille above a saved amount**, the cart line is marked, left out of the total and cannot be paid until it is changed. It is never repriced silently.
Rejected: a free amount without a minimum (Nikita cannot make a bouquet for 50 kr.; the lo-fi had a minimum); a slider (imprecise on a phone, and the buyer thinks in a number); hiding the field behind a link "Har du et bestemt beløb?" (kept as Felix's variant if the usability test shows four choices slow people down); a capacity rule for large amounts (Felix: payment up front evens it out).
Settled by Felix, 10 Dec, after seeing it: **5.000 kr. stays** as the ceiling; the label stays **"Eget beløb"**; **Nikita can switch it off**. And "it doesn't make sense that it says custom amount, then the input field, and then under the field it says kr. again", so:
- **The line under the field is gone.** The minimum already stands on the choice ("Fra 300 kr."); under the field only an error shows, when there is one. The shop's label is shortened to **"Beløb"**, because the field itself ends in "kr.". The till keeps "Beløb i kroner" (its field has no unit after it).
- **The switch** "Eget beløb i shoppen" is on the back office's Levering page, next to the card price, and is on by default. Off: the shop does not show the fourth choice, and checkout refuses an "eget" line already in a cart ("Eget beløb kan ikke vælges lige nu. Vælg Lille, Mellem eller Stor i kurven, og prøv igen."). **The till always offers it**, as the lo-fi wording "Kunden må skrive eget beløb" is about the customer; placement on the Levering page is a proposal. [Screenshot](design/proposals/2026-12-10-custom-amount-switch.png).
- **No "kr." after the field either** (Felix, 10 Dec, second look: "it's a given it's kr. and it looks out of place on its own"). The label is "Beløb"; the error and the line under the button say the amount in kroner.
Still open: Felix's frame.
Shown: [shop](design/proposals/2026-12-10-custom-amount-shop.png), [shop, too low](design/proposals/2026-12-10-custom-amount-shop-too-low.png), [till](design/proposals/2026-12-10-custom-amount-till.png).
Test: e2e in the shop (425 kr. to the cart, 250 refused) and on the till (1 refused, 425 registered); usability task "you want to spend about 450 kr. on a birthday bouquet".
Change: `openspec/changes/custom-amount`. Process note: [2026-12-10-custom-amount](process/2026-12-10-custom-amount.md).

### DD-74 The shop's own photos: the shelf bouquet as hero, a warmer Nikita, one product photo
Date: 2026-12-10 · Principles: P6 (the photos are the product), P8 (trust is local and real), P11 (a brand from the shop) · Evidence grade: C (Felix's call) · Felix's direction, built as he said
Problem: the hero showed the photo of Nikita (or a bouquet's product cutout), "Besøg Nikita" showed the same photo, and the local catalogue still had a stock picture uploaded as a test photo.
Decision (Felix, 10 Dec: "replace the hero with the new hero image we made, and apply a filter to the old nikita picture we use right now and apply it in the about me, also scrap all placeholder images, and only use the one i took for products"):
- **Hero:** the graded shelf photo with the Christmas bouquet (photo-direction's `shelf-graded`), unless Nikita adds a hero photo to "Månedens buket". A product cutout is no longer used as the hero: it is made for a card, on the photo ground, not for a wide picture. Desktop crop 16:10 keeps the bouquet (focal point 50 % 62 %). **Changed 18 Dec (Felix: "the hero is weighed too low and it actually cuts off the bouquet"):** the bouquet fills 31 % to 88 % of the photo's height, more than a 16:10 crop holds, so 62 % cut its lowest flowers. Now 50 % 70 %, which centres the bouquet and loses only leaf tips at both ends. Showing all of it on desktop needs a taller frame. **Felix chose 4:3 (18 Dec):** the desktop hero is 4:3 instead of 16:10 (this changes DD-71's 16:10), with the focal point at 50 % 74 %. The frame shows 60 % of the photo's height and the bouquet needs 57 %, so the whole bouquet shows with a little room. At 1280 × 800 the photo ends at about y 579, so the button stays on the first screen (DD-69's reason for the split). Tested in use: not yet; checked on a screenshot at 1280 × 800.
- **"Besøg Nikita":** the same photo of Nikita, with a warm white balance and then the hero's grade, so the two photos on the page share one light. The grade alone barely changed it (it works on yellows and reds; her photo is grey winter light). [Before, after, hero](design/proposals/2026-12-10-nikita-grade-before-after-hero.jpg).
- **Products:** only Felix's cutout (`buket.jpg`) on every card and occasion page; the stock test upload is deleted.
Rejected: the grade without the white balance (no visible change); a product cutout as hero (the old fallback; a card photo stretched to a hero).
Shown: [front page 390](design/proposals/2026-12-10-own-photos-390.png), [1280](design/proposals/2026-12-10-own-photos-1280.png).
Test: the usability test's first impression of the front page; Lighthouse LCP on the preview (the hero file is 480 KB; next/image serves it smaller).
Process note: [2026-12-10-own-photos](process/2026-12-10-own-photos.md).

### DD-75 The product photo says which size and price it shows
Date: 2026-12-10 · Principles: P3 (no surprise: the picture is not mistaken for the size chosen), P6 (the photo is the product) · Evidence grade: C (Felix's call) · Look: proposal
Problem: the occasion page shows the chosen size's photo, but falls back to Mellem's when a size has none, and "Eget beløb" always shows Mellem's. A buyer who picks Lille, or types 300 kr., could think the picture is what they get.
Decision (Felix, 10 Dec: "we add a small disclaimer text inside the product image where it will say what price point it reflects"): a line inside the photo, bottom left: **"Billedet viser Mellem · 400 kr."**, naming the size the shown photo actually belongs to and that size's price. It follows the choice: with its own Stor photo, choosing Stor says "Billedet viser Stor · 550 kr.". Meta role in the type scale, Ink on Paper at 90 % (well over AA), 8 px from the edges; the look is a proposal for Felix. Only on the occasion page, where sizes are chosen; not on cards (they show the "fra" price already) or the cart.
Rejected: the line under the photo (it reads as a caption for the whole page, and moves the heading); no line (the problem above).
Shown: [390](design/proposals/2026-12-10-photo-caption-390.png), [1280](design/proposals/2026-12-10-photo-caption-1280.png).
Test: e2e (Mellem shown for "Eget beløb"); usability test: after choosing Lille, "what will you receive?"

### DD-76 "Slet anledning" at the foot of the occasion page (proposal for Felix)

Date: 2026-12-16 · Principles: P11 (one system: the back office follows Polaris), heuristic 3 (user control and freedom: a mistake can be undone) · Evidence grade: C (Shopify Polaris: a destructive action sits apart at the end of the details page and is confirmed first)
Problem: Felix made an occasion twice while testing on 16 Dec and could not remove the copy. The back office had no way to delete an occasion, and the list did not show a new one until the page was reloaded (fix in [process note](process/2026-12-16-occasion-delete-and-refresh.md)).
Decision (fix; the look is a proposal for Felix): a "Slet anledning" button below "Gem", behind a hairline, with one line of help under it. The browser asks "Slet …? … det kan ikke fortrydes." before anything happens. Only an occasion nobody has ordered can be deleted: old orders point to theirs, so for one with orders she is told to switch off "Vis i shoppen" instead.
Rejected: deleting from the list (B4) with a swipe or an icon (easy to hit by mistake on a phone, and the list is for the daily toggles); deleting an ordered occasion and keeping only its name on the orders (the orders already store the name, but the slips and the monthly email join on the occasion; more change than a fix should carry); a custom confirm dialog in the brand's look (the browser's own is accessible and enough for an action she will rarely use).
Test: e2e "a new occasion shows in the list at once, and a duplicate can be deleted"; in the owner walkthrough, ask her to remove a test occasion.
