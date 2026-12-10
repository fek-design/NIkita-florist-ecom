# Agent walkthrough: busy first-time buyer (Mette)

**This is an agent walkthrough, not a human test.** An AI agent played the persona in a real browser. It can find friction, broken paths and inconsistencies, but it cannot measure real hesitation, trust or taste. Treat findings as hypotheses for the human usability tests.

## Persona and setup

- **Persona:** Mette, 34, office worker in Holbæk. First purchase from this shop (found it on Instagram). Ordering on her iPhone in a 15-minute lunch break: she scans instead of reading, taps the first thing that looks right, and gives up if a step is slow or unclear. She is used to phones and webshops.
- **Viewport:** 390×844, isMobile, touch, locale da-DK (Playwright Chromium, headless).
- **Network:** local (localhost:3000 frontend, localhost:4000 backend), no throttling, so speed was not judged.
- **Method:** one short Playwright script per step. After each step the agent took a screenshot, looked at it, and chose the next tap the way Mette would. Cart state carried between steps through saved browser storage. The agent did not read the app's source, except `frontend/e2e/checkout.spec.ts` to simulate the payment webhook.
- **Date and clock:** Thursday 10 Dec 2026, about 12:30. "I morgen" = Friday 11 Dec, Saturday = 12 Dec.
- The round "N" badge in the screenshots is the Next.js dev-mode indicator. It is not part of the shop.

## Task 1: Monthly bouquet and its price

> "Find out which bouquet the shop recommends this month, and what it costs."

- **Outcome:** success.
- **Steps:** 0 taps to answer (1 tap to confirm the sizes).
- **Path:** front page → "Månedens buket · Jul og advent · Se fra 250 kr." is visible on the first screen → tapped the button → product page: Lille 250 / Mellem 350 / Stor 500 kr.
- **Think-aloud:** "Big photo, then 'Månedens buket – Jul og advent', and the button says from 250. Done. I tap to check: three sizes, and Mellem 350 is already selected. Fine."
- **Issues:**
  - The hero photo (Nikita holding a large winter bouquet in a basket) is not the bouquet shown on the product page (a pink stock bouquet marked "Eksempel"). Mette taps the photo she liked and gets a different bouquet. This is a stand-in-photo issue that real photos may solve ([t1-01-home.png](busy-first-time-buyer/t1-01-home.png)).
  - The button says "fra 250 kr.", but the product page preselects Mellem at 350 kr. This is a small mismatch for someone who only scans.

## Task 2: Birthday bouquet delivered to her aunt, with a card, paid

> "Your aunt in Holbæk (4300) has her birthday on Saturday. Send her a bouquet for around 300 kr., delivered to her, with a short greeting on the card. Pay."

- **Outcome:** success with small difficulty: one failed "Betal" tap. Payment was simulated locally (see the note below).
- **Steps:** about 21 taps and inputs before Stripe: Fødselsdag card, Lille, postcode field, typing 4300, Anden dato, 12, + Tilføj et kort, the greeting, Læg i kurven, Gå til kurven, Gå til betaling, 4 contact fields, the "anden end mig" tick, recipient name, address, Betal (blocked), Stil den ved døren, Betal.
- **Path:** front page → "Hvad betyder blomsterne for dig?" → Fødselsdag → size, postcode, date, card → "Lagt i kurven" sheet → cart → /betaling → Stripe → order page.
- **Think-aloud:**
  - "Fødselsdag, from 250. The bouquet photo takes the whole screen; scroll for the sizes. 'Around 300': Lille is 250, and delivery is 80, so 330. Good enough."
  - "4300 → green tick 'Vi leverer til 4300 Holbæk. Levering: 80 kr.' Nice and instant."
  - "Saturday isn't a button, only 'I morgen' and 'Anden dato'. Anden dato opens a calendar, I tap 12 and it closes itself and shows 'lør. 12. dec.'. Easy." ([t2-04-otherdate.png](busy-first-time-buyer/t2-04-otherdate.png))
  - "The card costs 20 kr.? OK, it says so up front."
  - "The 'Lagt i kurven' sheet repeats what I chose (Fødselsdag · Lille, levering lør. 12. dec. til 4300, 350 kr.). Reassuring." ([t2-08-afteradd.png](busy-first-time-buyer/t2-08-afteradd.png))
  - "Checkout: name, e-mail twice, phone. Then 'Levering' with an address field straight away. Whose address? I nearly typed my aunt's address before I saw the checkbox 'Buketten skal leveres til en anden end mig' above it." ([t2-11-recipient.png](busy-first-time-buyer/t2-11-recipient.png))
  - "Tapped Betal and it jumped back to a red 'Vælg, hvad vi gør, hvis ingen er hjemme.' I hadn't seen it was required. One extra tap, but it showed me exactly what was missing." ([t2-13-after-betal.png](busy-first-time-buyer/t2-13-after-betal.png))
  - "'Ring til mig' – call me or call my aunt? I chose 'Stil den ved døren'."
  - "The payment page says 'Betal fekdesign'. Who is fekdesign? I was buying from Nikita Nielsen. That would make me stop." ([t2-15-stripe-loaded.png](busy-first-time-buyer/t2-15-stripe-loaded.png))
  - "The confirmation is excellent: order number, delivery Saturday to Inge Hansen at her address, the card text quoted, 350 kr., and Nikita's phone number." ([t2-18-order.png](busy-first-time-buyer/t2-18-order.png))
- **Payment simulated locally:** Stripe's hosted page showed only Apple Pay, Link, Klarna and the e-mail field in the headless browser. No card option rendered for the agent, so the card could not be entered. The order was completed with a signed `checkout.session.completed`, the way the project's own e2e test does it. This is not a usability finding; see "Limits".
- **Issues:** see findings 1–5.

## Task 3: Funeral bouquet, collected in the shop on Friday

> "A friend's funeral is on Friday. Order a bouquet for the bisættelse and pick it up yourself. Find out when you can pick it up." (Stopped before paying.)

- **Outcome:** success.
- **Steps:** 7 taps to reach checkout: Bisættelse card, Afhent i butikken, I morgen, 9–10, Læg i kurven, Gå til kurven, Gå til betaling.
- **Path:** front page → Bisættelse → Afhent i butikken → "Hvornår vil du hente?" → I morgen (fre. 11. dec.) → time grid 9–10 … 17–18 → cart → /betaling (contact fields only, no address).
- **Think-aloud:**
  - "Pick-up is a big button next to Levering. The text tells me the address in Tuse and that it's free."
  - "Friday → a grid of one-hour slots, 9 to 18. The answer is 'Friday from 9, in one-hour windows'. I take 9–10 so I have it before the funeral." ([t3-04-pickup-times.png](busy-first-time-buyer/t3-04-pickup-times.png))
  - "Checkout is short here: just my details. Nice."
  - "The bisættelse photo is a bright pink bouquet in a glass vase, and unlike the others it isn't marked 'Eksempel'. Is that what I get for a funeral?" ([t3-02-product-full.png](busy-first-time-buyer/t3-02-product-full.png))
- **Issues:**
  - The checkout and the cart say "Afhentning i butikken kl. 9–10, fredag 11. december" but do not repeat the address. Mette has to remember it from the product page. (The product page says "Om morgenen får du en e-mail med tidspunkt og adresse", which helps later.)
  - The Hjælp page says "Til en bisættelse leverer vi senest det tidspunkt, du skriver ved bestillingen". In the delivery mode on the Bisættelse product page, the agent saw no field for a time, only "Ønsker til buketten". The agent did not check whether checkout asks for it in the delivery case.

## Task 4: Delivery to Kalundborg (4400), phone and opening hours

> "You live in Kalundborg (4400). Can they deliver to you, and what does it cost? If not, what can you do instead? Also find the phone number and opening hours."

- **Outcome:** success.
- **Steps:** about 4 (open a product, type 4400, read; open the menu → Kontakt).
- **Path:** menu (no delivery entry) → a product page (Bare fordi) → postcode 4400 → red "Vi leverer ikke til 4400. Vælg afhentning i butikken i stedet." plus a button "Hent i butikken i Tuse i stedet". Typing "Kalundborg" gives the same answer. Phone and hours: menu → Kontakt jumps to the front page footer. The "Åbent mandag–lørdag 9–18" line peeks in at the top, and the phone number +45 28 25 74 13 is in the footer.
- **Think-aloud:**
  - "Menu has occasions, 'Besøg Nikita i Tuse' and 'Kontakt', but nothing about delivery. I'll just try the postcode box I saw earlier."
  - "Clear no, and it offers the alternative straight away. Good. But what does 'Holbæk og omegn' cover? I only find out by typing." ([t4-02-4400.png](busy-first-time-buyer/t4-02-4400.png))
  - "Under the red message, 'Hvornår skal den frem?' and 'Bestil senest kl. 18 …' are still shown, as if delivery were still possible."
  - "Kontakt: phone is right there. Opening hours are the line just above the footer, half cut off by the header. I found it, but the footer's own Kontakt list doesn't have hours."
- **Issues:** see findings 6–8.

## Findings

| # | Issue | Where | Evidence | Severity (0–4) | Suggested fix |
|---|---|---|---|---|---|
| 1 | Stripe's payment page names the seller "fekdesign", not the shop. A first-time buyer who came from Instagram may doubt she is paying the right shop. | Stripe Checkout header | [t2-15-stripe-loaded.png](busy-first-time-buyer/t2-15-stripe-loaded.png) | 3 (before launch) | Set the Stripe account's public business name, logo and colours to Nikita Nielsen before launch. This is the test account, but list it in the hand-over. |
| 2 | On checkout, the address field comes straight under "Levering", with the "anden end mig" checkbox easy to scan past. A gift buyer can type the recipient's address without ticking it, and the order then goes out under the buyer's name. | /betaling, Levering | [t2-11-recipient.png](busy-first-time-buyer/t2-11-recipient.png) | 2 | Make it an explicit two-way choice ("Til mig" / "Til en anden") before the address, or ask the question on the product page, where the gift context is already known. |
| 3 | "Hvis ingen er hjemme" is required, but nothing says so until Betal fails. That costs one extra tap and a jump back. | /betaling | [t2-13-after-betal.png](busy-first-time-buyer/t2-13-after-betal.png) | 1 | Preselect a sensible default (for example "Stil den ved døren"), or mark the group as required. |
| 4 | "Ring til mig" is ambiguous when the bouquet is a gift: does it mean the buyer or the recipient? | /betaling, Hvis ingen er hjemme | [t2-13-after-betal.png](busy-first-time-buyer/t2-13-after-betal.png) | 1 | Use "Ring til mig (afsender)", or show the buyer's number inline. |
| 5 | The site promises MobilePay ("Du betaler med MobilePay eller kort"), but the Stripe page showed Apple Pay, Link and Klarna and no MobilePay. In the agent's browser it showed no card option either. | Cart, checkout, Stripe | [t2-15-stripe-loaded.png](busy-first-time-buyer/t2-15-stripe-loaded.png) | 2 (verify on a real iPhone) | Turn on MobilePay in Stripe and check on a real device which methods appear, or soften the promise. |
| 6 | The delivery area "Holbæk og omegn" is never listed (not in Hjælp, menu or product page). You only learn it by typing a postcode. | Product page, Hjælp "Hvad koster levering?" | [t4-02-4400.png](busy-first-time-buyer/t4-02-4400.png) | 2 | List the covered postcodes or towns (or a small map) in Hjælp, and link it from the delivery line. |
| 7 | After "Vi leverer ikke til 4400", the date buttons and "Bestil senest kl. 18 … levering" stay visible, which suggests delivery is still possible. | Product page, delivery block | [t4-02-4400.png](busy-first-time-buyer/t4-02-4400.png) | 1 | Hide or dim the date block until a postcode is accepted. Optionally add "Ring og hør" for addresses just outside the area. |
| 8 | Opening hours are only on the front page's "Besøg Nikita" section. Menu → Kontakt lands with that line half under the header, and the footer's Kontakt list has no hours. | Front page #kontakt, footer | not kept (10-screenshot limit) | 1 | Add "Åbent man–lør 9–18" to the footer contact list, so it is on every page. |
| 9 | The hero bouquet (the owner's real photo) is not the bouquet on the "Månedens buket" product page (a stock bouquet), and "fra 250 kr." opens with Mellem 350 kr. selected. | Front page → /anledning/jul-og-advent | [t1-01-home.png](busy-first-time-buyer/t1-01-home.png) | 1 | Use the hero photo on the product page once the owner's photos arrive (already planned under the stand-in rule). Consider preselecting the size the button names. |
| 10 | The bisættelse photo (bright pink, in a glass vase) is not marked "Eksempel" and may not match what a funeral buyer expects. | /anledning/bisaettelse | [t3-02-product-full.png](busy-first-time-buyer/t3-02-product-full.png) | 1 (*agent opinion*) | Replace it with the owner's funeral work, or at least mark it "Eksempel" like the others. |
| 11 | Hjælp promises a delivery time for funerals "du skriver ved bestillingen", but the product page has no field for a time. Not checked in checkout's delivery case. | /hjaelp vs /anledning/bisaettelse | — | 2 (if confirmed) | Add a "Senest kl." field for bisættelse deliveries, or change the Hjælp text to point to "Ønsker til buketten". |
| 12 | Pick-up checkout and cart do not repeat the shop's address. | /kurv, /betaling (pick-up) | [t3-04-pickup-times.png](busy-first-time-buyer/t3-04-pickup-times.png) | 0–1 | Add "Tuse Byvej 94, 4300 Tuse" to the pick-up line in "Din ordre". |

## What worked well

- **Task 1 needs no taps.** The monthly bouquet's name and starting price are on the first screen.
- **The postcode check is instant and plain:** a green "Vi leverer til 4300 Holbæk. Levering: 80 kr.", and a red no with a one-tap pick-up alternative for 4400 or "Kalundborg". The town name works as well as the number.
- **The date picker:** "I morgen" covers the common case. The calendar shows past days crossed out, closes itself on a tap, and the button then reads "lør. 12. dec.".
- **The running price line** ("Lille 250 kr. + kort 20 kr. + levering 80 kr. = 350 kr. inkl. moms") means no surprise totals. The card fee is stated before you add a card.
- **The "Lagt i kurven" sheet** confirms the item, day and postcode, and offers "Gå til kurven" right away.
- **Pick-up is quick:** 7 taps to checkout, clear one-hour slots, and a short checkout without an address.
- **Validation** scrolls to the missing field and says in plain Danish what to do.
- **The confirmation page** repeats everything that matters (recipient, address, day, card text, amount) and gives Nikita's phone number.
- **No account needed**, and the site says so at the payment step.

## Limits of this run

- An agent cannot feel impatience, trust or delight. "Would Mette give up here?" is a guess. Tap counts are reliable; emotional weight is not.
- Local network without throttling, so speed and loading on 4G were not judged.
- Stripe's hosted page did not render a card form in headless Chromium. The agent could not test card entry, MobilePay or Apple Pay, and payment was **simulated locally** with a signed webhook. Finding 5 needs a check on a real iPhone.
- Headless Chromium with an iPhone-sized viewport is not Safari on iOS. Keyboard behaviour, autofill and the tap feel were not tested.
- The agent knew the task wording (postcode 4300, Saturday) exactly. A real user might type "Holbæk" or hesitate over which day Saturday is.
- Stand-in photos ("Eksempel") are temporary, so findings 9 and 10 may go away once the owner's photos are in.
