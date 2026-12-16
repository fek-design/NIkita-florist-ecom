# Agent walkthrough: older, careful buyer (Hanne)

**This is an agent walkthrough, not a human test.** An AI agent played the persona in a real browser. It can find friction, broken paths and inconsistencies, but it cannot measure real hesitation, trust, eyesight or taste. Treat findings as hypotheses for the human usability tests.

## Persona and setup

- **Persona:** Hanne, 68, retired, lives in Holbæk. Smaller Android phone with larger text. Reads everything carefully, distrusts paying online, wants to know exactly what happens and what it costs before she pays. Small text, jargon and English words are hard for her. The funeral task (3) matters most: she is sad and wants a calm, clear path. She would rather phone than guess.
- **Viewport:** 360×740, deviceScaleFactor 3, isMobile, touch, locale da-DK, Android Chrome user agent (Playwright Chromium, headless).
- **Larger text:** `document.documentElement.style.fontSize = "125%"` after every load (root 20 px). It was applied to the shop only, not to Stripe's page.
- **Network:** local (localhost:3000 / :4000), no throttling, so speed was not judged.
- **Method:** one short Playwright script per step with a persistent browser profile (so the cart carried over). After each step: screenshot, look, decide the next tap as Hanne. No app source was read, except `frontend/e2e/checkout.spec.ts` to simulate the payment webhook.
- **Clock:** Thursday 10 Dec 2026. "I morgen" = Friday 11 Dec; "Saturday" = 12 Dec; the funeral "Friday" = 11 Dec.
- **Artefacts, not findings:** the red "N 1 Issue" badge is the Next.js dev overlay. The console shows a hydration attribute mismatch, which is very likely caused by the agent's own `style` on `<html>`. Several persona agents ran at the same time against the same database, so delivery capacity was shared (see finding 1).

**Does the layout cope with 125% text?** Yes, mostly. No horizontal scrolling on any shop page (scrollWidth stayed 360). Buttons and text grow and wrap cleanly. Strains: the "I morgen" tile wraps to "I / morgen" when selected in pickup mode (the check mark takes room), the size tiles' labels sit tight, the calendar popup grows long enough to lie over the footer (finding 4), and some small marks (the green check before "Vi leverer til 4300", the checkbox for "leveres til en anden") do not grow with the text.

## Task 1: Monthly bouquet and its price

> "Find out which bouquet the shop recommends this month, and what it costs."

- **Outcome:** success.
- **Steps:** 0 taps to answer, 1 tap to see the sizes.
- **Path:** front page → under the photo of Nikita: "Månedens buket / Jul og advent / Se fra 250 kr." → tapped → Lille 250 / Mellem 350 / Stor 500 kr. and "Vi leverer i Holbæk og omegn … for 80 kr."
- **Think-aloud:** "There's the lady from the shop with a big basket of winter flowers. 'Månedens buket, Jul og advent, fra 250 kr.' Good, I can read it without my glasses. … Now the picture is a pink summer bouquet held by a hand, and it says 'Eksempel'. Example of what? Is that what I get for Christmas?"
- **Issues:** the product photo for "Jul og advent" is a pink, spring-like bouquet, not the winter bouquet on the front page. The single word "Eksempel" does not say what it means ("Billedet er et eksempel; buketten bindes med sæsonens blomster" would). See [01](older-careful-buyer/01-home-monthly.png).

## Task 2: Birthday bouquet delivered to her aunt, around 300 kr., with a card, paid

> "Your aunt in Holbæk (4300) has her birthday on Saturday…"

- **Outcome:** success with difficulty. Saturday was refused at the payment step; Hanne had to start the bouquet over and accepted Friday (the day before) instead. Payment simulated locally.
- **Steps:** about 22 actions on the first attempt (category, size, postcode, "Anden dato", 12, add card, type greeting, add to cart, go to cart, go to checkout, 4 contact fields, tick "til en anden", 2 recipient fields, "Ring til mig", Betal), then about 12 more to recover (back to cart, "Ret", find choices reset, remove, redo size/postcode/day/card, add, checkout, Betal). Roughly 34 in all.
- **Path:** front page → Fødselsdag → Lille 250 → postcode 4300 ("Vi leverer til 4300 Holbæk. Levering: 80 kr.") → Anden dato → calendar → 12 → "+ Tilføj et kort (20 kr.)" → greeting → summary "Lille 250 kr. + kort 20 kr. + levering 80 kr. = 350 kr. inkl. moms" → Læg i kurven → sheet "Lagt i kurven" → Gå til kurven → Gå til betaling → form → Betal 350 kr. → **"Dagen kan desværre ikke længere vælges. Vælg en anden dag."** → back to cart → "Ret" → product page with everything reset to Mellem, no postcode, no card → removed the line, rebuilt it for Friday 11 → Betal → Stripe (shows "Betal fekdesign 350,00 kr.", details match line by line) → payment simulated locally → order page "Betalingen er gennemført / Det sker nu…".
- **Think-aloud:**
  - "'Around 300 kr.' The small one is 250, but then 80 for delivery and 20 for the card, so 350. I like that it adds it up for me in one line, 'inkl. moms'. Now I know." ([03](older-careful-buyer/03-price-sum.png))
  - Calendar: "Crossed-out days can't be chosen, it says so. Good. Saturday 12 is not crossed out." But the calendar box lies over the brown bottom of the page, and the total and the button are hidden under it until she picks a day ([02](older-careful-buyer/02-calendar-over-footer.png)).
  - Checkout: "Do I tick 'Buketten skal leveres til en anden end mig'? Yes, it's Inge's address. The little box is tiny, but I can tap the words." "'Ring til mig' if no one is home: to me or to Inge? I'll assume me."
  - "'Din ordre' shows the bouquet, the day and 350 kr., but not Inge's name, the street or what the card says. I want to see it all once more before I pay."
  - **At the pay button:** "'Dagen kan desværre ikke længere vælges.' But I chose Saturday from your own calendar a minute ago! And where do I choose another day? There's nothing here to change the day." ([04](older-careful-buyer/04-day-refused-at-checkout.png)) "I'll go back to the basket… 'Ret'… now it's a different size, no postcode, and my card text is gone. I'd have to type it all again. At this point I'd phone Nikita."
  - On Stripe: "'Betal fekdesign'? Who is fekdesign? I wanted to pay the florist in Tuse. And 'Sandkasse', 'Link', 'Klarna'… English and strange names. This is exactly why I don't pay online." ([06](older-careful-buyer/06-stripe-fekdesign.png)) Tapping "Vis detaljer" did reassure her: the lines match 250 + 20 + 80 = 350.
  - Order page: "Order number 1123, delivered Friday 11 December to Inge Hansen, Smedelundsgade 1; if nobody is home they call me; the card text; paid 350 kr.; Nikita's phone number. That's everything I wanted to know." ([07](older-careful-buyer/07-order-confirmed.png))
- **Could she phone instead?** Yes: the phone number is in the footer on every page, and the order page and help page say "Ring til Nikita på +45 28 25 74 13". It is **not** offered next to the "day can't be chosen" error, which is where she needed it.
- **Issues:** findings 1, 2, 3, 4, 5, 6, 8.

## Task 3: Funeral bouquet, collected in the shop, stop before paying

> "A friend's funeral is on Friday. Order a bouquet for the bisættelse and pick it up yourself. Find out when you can pick it up."

- **Outcome:** success (stopped on the checkout page, Betal 320 kr. not pressed).
- **Steps:** 12 actions: Bisættelse, Lille, Afhent i butikken, I morgen, 9–10, add card, type card, "Ønsker til buketten", type wish, Læg i kurven, Gå til kurven, Gå til betaling.
- **Path:** front page → "Bisættelse fra 300 kr." → Lille 300 / Mellem 400 / Stor 550 → "Afhent i butikken": "Hent gratis i butikken på Tuse Byvej 94, 4300 Tuse. Vælg dag og tidspunkt, så er buketten klar, når du kommer." → I morgen → "Tidspunkt fredag 11. december": hourly slots 9–10 … 17–18, and "Om morgenen får du en e-mail med tidspunkt og adresse." → card + wish ("Rolige farver, gerne hvidt og grønt.") → "Lille 300 kr. + kort 20 kr. + afhentning 0 kr. = 320 kr. inkl. moms" → cart shows wish, pickup Friday kl. 9–10 → checkout asks only name, email, phone; "Din ordre" shows pickup kl. 9–10, Friday 11 December, 320 kr.
- **Answer to "when can she pick it up":** Friday 11 December, in any one-hour slot from 9 to 18 (she chose 9–10, before the ceremony).
- **Think-aloud:**
  - "Bisættelse… oh. The picture is bright pink and red, roses and carnations in a glass vase. That's a birthday bouquet. It's the same picture as 'Bare fordi'. And here it doesn't say 'Eksempel', so is this really what I'll get for Bent's funeral?" ([08](older-careful-buyer/08-funeral-photo-same-as-bare-fordi.png))
  - "No words on the page about funeral flowers: no ribbon with text ('bånd'), nothing about bringing it to the chapel, nothing about white or calm colours. I'll write my wish in 'Ønsker til buketten'. It says Nikita follows the wish 'så vidt det kan lade sig gøre'. That's honest."
  - "Pick up: free, in Tuse, the address is there, and I choose the hour. Nine to ten, then I'm at the chapel in time. And I get an e-mail in the morning. Calm and clear, I like this part." ([09](older-careful-buyer/09-pickup-slots.png))
  - "The basket box says 'Afhentning' but the little link is called 'Ret levering'… it's not a delivery." (accessible name; visible text is "Ret")
  - "On the payment page, 'Afhentning i butikken kl. 9–10', but which shop again? I'd like the address repeated here."
- **Could she phone instead?** Yes, the phone number is in the footer; the funeral page itself has no "ring hellere" line, which would suit this occasion.
- **Issues:** findings 7, 9, 10.

## Task 4: Delivery to Kalundborg (4400), shop phone and opening hours

- **Outcome:** success.
- **Steps:** about 6 (menu, Hjælp, open "Hvad koster levering?", search "Kalundborg", open a bouquet page, type 4400); phone and hours by scrolling the front page.
- **Path:** menu has no "Levering" entry → footer "Hjælp" → "Hvad koster levering?": "Henter du selv i butikken, er det gratis. Levering i Holbæk og omegn koster 80 kr." → search "Kalundborg": "0 spørgsmål passer … ring til Nikita på +45 28 25 74 13" → on a bouquet page, postcode 4400: **"Vi leverer ikke til 4400. Vælg afhentning i butikken i stedet."** plus a button "Hent i butikken i Tuse i stedet" (typing "Kalundborg" gives the same with the town name) ([10](older-careful-buyer/10-kalundborg-refused.png)).
- **Answer:** no delivery to Kalundborg; instead collect free in Tuse (or phone). Phone +45 28 25 74 13; "Åbent mandag–lørdag 9–18" in the "Besøg Nikita" block on the front page. The footer contact block has phone, email and address but not the hours.
- **Think-aloud:** "'Holbæk og omegn': is Kalundborg 'omegn'? I had to type my postcode to find out. When it says no, it tells me what to do instead, that's kind. But it's 40 minutes to Tuse; I'd want to ask Nikita if she can make an exception, and the 'no' doesn't mention her phone."
- **Issues:** finding 11.

## Findings

| # | Issue | Where | Evidence | Severity (0–4) | Suggested fix |
|---|---|---|---|---|---|
| 1 | The calendar offered Saturday 12 Dec as open, but the payment step refused it ("Dagen kan desværre ikke længere vælges. Vælg en anden dag."). Retried: same. Probably the day's capacity was filled by parallel test orders and/or the agent's own abandoned Stripe session, so the cause needs checking, but the mismatch reached the customer at the very last step. | Checkout, after Betal | [04](older-careful-buyer/04-day-refused-at-checkout.png) | 3 | Grey out full days in the calendar using the same rule the checkout uses; check capacity when adding to the cart; check whether unpaid, abandoned sessions hold a slot and for how long. |
| 2 | The "day can't be chosen" error gives no way to choose another day on that page, and no phone number. | Checkout | [04](older-careful-buyer/04-day-refused-at-checkout.png) | 3 | Put a day picker (or a link straight to it) inside the error, plus "eller ring til Nikita på …". |
| 3 | "Ret" (Ret levering) in the cart opens the bouquet page with everything reset (Mellem, no postcode, no day, card text gone). Editing means rebuilding the bouquet and risks a duplicate line. | Cart → product page | [05](older-careful-buyer/05-ret-resets-choices.png) | 3 | Let "Ret" edit day/address in place, or open the product page pre-filled with the line's choices and update that line. |
| 4 | The Stripe page says "Betal **fekdesign**", not Nikita Nielsen; also "Sandkasse", "Link", "Klarna". For a buyer who distrusts online payment, an unknown company name at the moment of paying is alarming. | Stripe Checkout | [06](older-careful-buyer/06-stripe-fekdesign.png) | 3 (launch blocker) | Set the Stripe account's public business name and logo to the shop before launch; say on the checkout page "Du betaler til Nikita Nielsen via Stripe". ("Sandkasse" is test mode only.) |
| 5 | The calendar popup lies over the footer and hides the total and "Læg i kurven" until a day is picked. With large text it is very tall. | Product page, "Anden dato" | [02](older-careful-buyer/02-calendar-over-footer.png) | 2 | Let the calendar push the content down (in flow) instead of floating over it. |
| 6 | The checkout's "Din ordre" box does not repeat the recipient name, street or card text; the cart cuts the card text off ("…Kæ …"). Hanne cannot read back everything before paying. (The order page afterwards does it perfectly.) | Cart, checkout | [03](older-careful-buyer/03-price-sum.png) | 2 | Show the full card text in the cart, and the recipient + address + card in "Din ordre" just above Betal. |
| 7 | The Bisættelse photo is a bright pink/red party bouquet in a vase, identical to "Bare fordi", and unlike the other categories it is not marked "Eksempel", so it reads as the real product. Inappropriate for a grieving buyer. | Front page grid, /anledning/bisaettelse | [08](older-careful-buyer/08-funeral-photo-same-as-bare-fordi.png) | 3 | Use a calm funeral bouquet photo (owner's own before launch); mark stand-ins consistently. |
| 8 | "Eksempel" is unexplained, and the "Jul og advent" product photo (pink bouquet) contradicts the winter bouquet on the front page. | Product pages | [01](older-careful-buyer/01-home-monthly.png) | 2 | One plain sentence: "Billedet er et eksempel. Nikita binder med sæsonens blomster." Match photo to occasion. |
| 9 | The funeral page says nothing occasion-specific: no ribbon/"bånd" text option, nothing about delivery to church or chapel, no "ring hellere til Nikita" for a personal talk. Help says funeral deliveries arrive "senest det tidspunkt, du skriver" (the field appears only in checkout, "valgfrit"). | /anledning/bisaettelse | [09](older-careful-buyer/09-pickup-slots.png) | 2 | A short calm line on the funeral page: what she can ask for (bånd, colours), that the latest time is asked at checkout, and the phone number. Ribbon is a product question for Nikita. |
| 10 | Wording inconsistencies: "Ret levering" on a pickup; "Ring til mig" when the bouquet goes to someone else (who is "mig"?); checkout says "Afhentning i butikken" without the address. | Cart, checkout | n/a | 1 | "Ret afhentning"; "Ring til mig (bestilleren)"; repeat "Tuse Byvej 94" in the pickup summary. |
| 11 | "Holbæk og omegn" is vague; the 4400 refusal offers pickup but not the phone number. Footer contact has no opening hours (they are only in "Besøg Nikita"). | Product page postcode, footer | [10](older-careful-buyer/10-kalundborg-refused.png) | 1 | List the covered postcodes/towns in Help; add "eller ring og hør" to the refusal; add "Åbent man–lør 9–18" to the footer contact. |
| 12 | Some marks do not scale with larger text: the delivery checkbox is about 15×20 px (the label is tappable, so it works), the green check icon stays small. | Checkout, product page | measured box 14.9×20 px | 1 | Size checkbox and icons in rem/em. |

## What worked well

- **Prices are never a surprise.** Every choice updates one plain sum ("Lille 250 kr. + kort 20 kr. + levering 80 kr. = 350 kr. inkl. moms"), the cart and checkout repeat it, and Stripe's details match line by line. This is exactly what Hanne needs.
- **Danish, plain words** throughout the shop; no English in the shop itself (only on Stripe).
- **Postcode check is instant and kind:** green "Vi leverer til 4300 Holbæk. Levering: 80 kr."; a refusal names the alternative and gives a one-tap button.
- **Pickup flow for the funeral is calm and clear:** address, free, one-hour slots, "Om morgenen får du en e-mail med tidspunkt og adresse."
- **The order page** tells her what happens next in numbered steps, with recipient, address, card text, amount and Nikita's phone number.
- **The calendar explains itself** ("Vi leverer mandag til lørdag. Overstregede dage kan ikke vælges.").
- **Phone number is always within reach** (footer on every page, help page, order page, empty help search).
- **"Ændre levering for hele kurven?"** dialog explains clearly that one order has one delivery, when mixing pickup and delivery.
- **125% text:** no horizontal scroll anywhere in the shop; big, full-width buttons.
- **Trust cues:** CVR number, real address, "Kortoplysninger håndteres af Stripe og kommer aldrig forbi butikken", "Ingen konto nødvendig".

## Limits of this run

- An agent cannot feel grief, distrust or fatigue; the think-aloud is a reconstruction, not Hanne's real reaction. Whether she would actually phone instead, and when, needs a real older tester.
- Larger text was emulated by root font size, not by Android's system font scaling or display zoom, which can behave differently (e.g. on Stripe's page, which was not scaled here).
- Stripe's hosted card form did not render fully in headless Chromium, so card entry and MobilePay were not tried; payment was simulated locally with a signed `checkout.session.completed`.
- Finding 1 may be partly caused by parallel agents and the agent's own abandoned session competing for the same day's capacity; the cause was not inspected (no source reading), only the customer-visible mismatch.
- No real network, older device or slow CPU, so speed and loading states were not judged. Reading comfort, contrast and photo tone were judged from screenshots only.
