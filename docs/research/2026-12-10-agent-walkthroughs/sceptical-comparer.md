# Agent walkthrough: the sceptical comparer (Anders)

**This was an agent walkthrough, not a test with a real person.** An AI agent played the persona in a real browser. Treat the results as hypotheses to check with real users.

## Persona and setup

- **Anders, 52**, sales manager in Roskilde. He has bought from Interflora and Euroflorist before and compares against them. He distrusts small online shops and looks for trust signals: CVR, address, phone, terms, complaints, who the florist is, and real photos. He checks that the first price he sees is the price he pays, reads the terms before paying, and notices anything unfinished or inconsistent.
- **Device:** Chromium through Playwright, viewport 390x844, `isMobile`, touch, locale da-DK, local dev servers (localhost:3000 and :4000). Network was local and unthrottled. The Next.js dev indicator ("N" badge) shows on every screenshot and is not part of the shop.
- **Method:** the agent took one step at a time, took a screenshot and looked at it before choosing the next tap. It worked only through the UI and did not read the app's source. Other persona agents were placing orders in the same local database at the same time (see the limits section).
- **Payment:** Stripe's hosted card form does not accept automated input. The payment was therefore **simulated locally** with a signed `checkout.session.completed` webhook, the same way the project's e2e test does it. This is not a usability finding.

## Task 1: "Which bouquet does the shop recommend this month, and what does it cost?"

**Outcome: success.** 1 tap. Path: Front page → "Se fra 250 kr." → /anledning/jul-og-advent.

- *"Månedens buket: Jul og advent", right under the photo. Clear. 'Fra 250 kr.', good, a price straight away, like Interflora."*
- *"The big photo shows a real woman with a wintry bouquet, so that must be the florist. Good. But I tap through, and the Christmas bouquet is pink roses in a studio shot with 'Eksempel' beside it. That isn't the bouquet in the front-page photo. So what will I actually get?"*
- *"The button said 'fra 250 kr.', but the page opens with Mellem at 350 kr. already selected. Not a trick, the three prices are side by side, but I notice it."*

Issues: the product photo is a stand-in that does not match the hero bouquet or the season (02). The "Eksempel" label is honest, but it lowers trust. The default size (350) is not the price on the button (250).

## Task 2: Birthday bouquet of about 300 kr., delivered to his aunt in Holbæk on Saturday, with a card, paid

**Outcome: success with difficulty.** The order was paid, but for **Friday 11 Dec**, because Saturday was refused at payment. About 22 taps and inputs to the first payment attempt, plus about 18 more to retry.

Path: Menu → Fødselsdag → Lille (250) → postcode 4300 → "Anden dato" → 12 → "+ Tilføj et kort" → greeting → Læg i kurven → Gå til kurven → (footer) Handelsbetingelser → back → Gå til betaling → form, tick "Buketten skal leveres til en anden end mig", recipient, "Aflevér den hos en nabo" → Betal 350 kr.

- *"'Vi leverer til 4300 Holbæk. Levering: 80 kr.' Clear and immediate. Interflora makes you wait until checkout for that."*
- *"A card costs 20 kr. extra. Interflora and Euroflorist include a card. Small, but it feels like a nickel-and-dime."*
- *"The running total updates: 'Lille 250 kr. + kort 20 kr. + levering 80 kr. = 350 kr. inkl. moms.' That's exactly what I want. No surprises."*
- In the cart, *"'Buketter 270 kr.' includes the card. Fine once you add it up."* (03)
- Terms: *"Seller, CVR, address, phone, why flowers are exempt from the right of withdrawal (with the section of the law), complaints, Nævnenes Hus. More honest than many big shops. One typo: 'koster 20 kr..'"* He also noticed the hotmail address and Facebook "(link følger)" on every page: *"A hotmail address and a missing Facebook link make it look like a hobby."*
- Stripe page (04): *"Wait. 'Betal **fekdesign** 350,00 kr.'? Who is fekdesign? I'm buying from Nikita Nielsen. This is where I would close the tab."* The Stripe page also showed Apple Pay, Link and Klarna as quick options, while the shop had promised "MobilePay eller kort". In this headless run the card form did not show at all (see the limits section).
- On a later attempt, the checkout page said **"Dagen kan desværre ikke længere vælges. Vælg en anden dag."** (05), after the whole form had been filled in. *"But the calendar let me pick it two minutes ago."* The cart still showed "Lørdag 12. december" with no warning. The product-page calendar still offered the 12th as available (06). A fresh cart line for the 12th was refused again. The checkout response carried a `problems` list, so the server refuses the day, but the calendar does not show this.
- *"How do I change the day?"* He tapped "Ret" on the cart's delivery box. It opens the product page with **everything reset**: size back to Mellem, postcode empty, card greeting gone (07). He re-entered everything and chose Friday.
- Confirmation (08): *"Order number, the recipient's address, what happens if nobody is home, the card text quoted back, 'Betalt: 350 kr.', and her phone number. Good, that's better than I expected."*

Issues: the payee shows as "fekdesign"; a day is refused only at payment although the calendar and cart accept it; "Ret" throws away what he entered; card is an extra charge; hotmail and "(link følger)" look unfinished; "20 kr.." typo.

Likely cause, not verified: capacity for Saturday was used up by orders that the other agents and the agent's own abandoned Stripe sessions created that day. In that case the calendar counts capacity differently from the checkout.

## Task 3: Bouquet for a bisættelse on Friday, collected in the shop; when can he collect it? (stopped before paying)

**Outcome: success.** 7 taps to the payment page. Path: Front page → Bisættelse → Lille 300 → "Afhent i butikken" → "I morgen (fre. 11. dec.)" → "9–10" → Læg i kurven → Gå til kurven → Gå til betaling.

- *"Hourly slots from 9–10 to 17–18 on Friday (09). If the funeral is at 11, I take 9–10. Very clear. 'Afhentning 0 kr.' Free, stated plainly."*
- *"The funeral bouquet photo is a pink-and-red bouquet in a glass vase, the same photo as 'Bare fordi'. It's the only occasion without 'Eksempel', so I take it as the real thing, and pink in a vase is not what I'd bring to a bisættelse."*
- *"No ribbon (bånd) option. At Interflora funeral flowers come with a ribbon text, and here I only get a 20 kr. card."*
- The cart box is headed "Afhentning", but its link reads "Ret levering" to screen readers.
- The checkout summary says "Afhentning i butikken kl. 9–10, fredag 11. december", but it does not repeat the shop address. The address is only on the product page.

Answer found: **Friday 11 Dec, any hour from 9 to 18. He chose 9–10**, and the shop sends an email with time and address that morning.

## Task 4: Kalundborg (4400): delivery? Cost? Alternative? Phone and opening hours

**Outcome: success.** 3 taps and inputs. Path: Front page → Bare fordi → postcode "4400" (also tried "Kalundborg").

- *"'Vi leverer ikke til 4400. Vælg afhentning i butikken i stedet.' With a button 'Hent i butikken i Tuse i stedet' (10). Clear, and it offers a way out. Interflora would just send a partner florist."*
- *"'Holbæk og omegn' doesn't say how far 'omegn' goes. I had to pick a bouquet and type my postcode to find out. Neither the help page ('Hvad koster levering?') nor the terms list the postcodes."*
- Phone: +45 28 25 74 13, in the footer on every page. Opening hours: *"Åbent mandag–lørdag 9–18"*, found on the front page in "Besøg Nikita" and in the terms, but **not in the footer or on the help page**. The menu link "Kontakt" only scrolls to `/#kontakt` on the front page.

## Findings

| # | Issue | Where | Evidence | Severity (0–4) | Suggested fix |
|---|---|---|---|---|---|
| 1 | The Stripe payment page shows the payee as **"fekdesign"**, not Nikita Nielsen. A sceptical buyer stops paying here. | Stripe Checkout | [04](sceptical-comparer/04-stripe-fekdesign.png) | 4 | Set the Stripe account's public business name, statement descriptor and logo to the shop before launch, and add a row to the handover doc |
| 2 | A delivery day the calendar offers (Sat 12 Dec) is refused only at "Betal", after the whole form is filled in. Cart and calendar still show the day as fine. | Product calendar → checkout | [05](sceptical-comparer/05-day-refused-at-payment.png), [06](sceptical-comparer/06-calendar-still-offers-saturday.png) | 3 | Use the same capacity rule in the calendar as in checkout, and check the day again on the cart page. Name the day in the error, with a direct "Vælg en anden dag" control |
| 3 | "Ret" in the cart opens a blank product form: size, postcode, date and card greeting are lost | Cart → "Ret levering" | [07](sceptical-comparer/07-ret-resets-form.png) | 3 | Open the product page with the line's choices pre-filled, or edit date and place in the cart |
| 4 | Product photos are stand-ins, and the same photo is reused across occasions. The Christmas "månedens buket" photo shows pink roses, unlike the hero bouquet. The funeral photo (pink, in a vase) is not labelled "Eksempel". | Front-page grid, product pages | [01](sceptical-comparer/01-home.png), [02](sceptical-comparer/02-monthly-bouquet.png) | 3 (before launch) | The owner's own photos per occasion (skill override 4). Until then, label the funeral photo too |
| 5 | The checkout promises "MobilePay eller kort", but Stripe showed Apple Pay, Link and Klarna. MobilePay was not visible in this run. | Checkout → Stripe | [04](sceptical-comparer/04-stripe-fekdesign.png) | 2 | Check MobilePay is enabled on the live account. Turn off Link and Klarna if they are not wanted, or name them |
| 6 | Unfinished signals: a hotmail contact address and "Facebook (link følger)" on every page | Footer | [01](sceptical-comparer/01-home.png) | 2 | Add the Facebook link or remove the row. Consider a shop email domain |
| 7 | The delivery area "Holbæk og omegn" is not defined anywhere. You can only find out by typing a postcode on a product page. | Product page, help, terms | [10](sceptical-comparer/10-kalundborg.png) | 2 | List the postcodes (or a map) in the help answer "Hvad koster levering?" and the terms |
| 8 | Opening hours are missing from the footer and the help page. The "Kontakt" menu item is only an anchor on the front page. | Footer, menu | [01](sceptical-comparer/01-home.png) | 1 | Add hours to the footer contact block |
| 9 | A card costs 20 kr. Comparable chains include one for free. | Product page | — | 1 | Owner's business decision; at least say what the card is (size, handwritten?) |
| 10 | Default size (Mellem 350) differs from the "fra 250 kr." on the button that leads there | Front page → product | [02](sceptical-comparer/02-monthly-bouquet.png) | 1 | Defensible (the middle is the usual default). Consider whether "fra" should land on the "fra" size |
| 11 | The calendar offers 24, 25, 26 and 31 Dec for delivery | Calendar | [06](sceptical-comparer/06-calendar-still-offers-saturday.png) | 1–2 (to confirm) | Confirm with the owner whether she works on the holidays, and block the days if not |
| 12 | No ribbon (bånd) option for funeral flowers; only a card | Bisættelse | [09](sceptical-comparer/09-pickup-times.png) | 1 | Ask the owner whether ribbons are offered. If so, add an option or mention it in the "ønsker" hint |
| 13 | "Ret levering" link label on a pickup line; checkout summary for a pickup lacks the shop address; terms typo "20 kr.." | Cart, checkout, terms | [03](sceptical-comparer/03-cart.png) | 1 | Label "Ret afhentning"; add the address to the pickup line; fix the typo |

## What worked well

- **Price transparency is better than the chains'.** The running total on the product page names every part ("250 + kort 20 + levering 80 = 350 kr. inkl. moms"), and the same 350 kr. appears in the cart, on the checkout and on Stripe. No surprises.
- **Delivery check at the postcode**, with an immediate yes/no and a one-tap pickup alternative when the answer is no.
- **Trust basics are complete**: CVR, full address, phone and "Sikker betaling" in every footer. The front page shows a real person and the workshop. The terms are clear, honest about the right of withdrawal, and name the complaints body.
- **Pickup slots** are concrete (hourly, 9–18) and free.
- **Recipient handling**: the "til en anden end mig" tick, the "hvis ingen er hjemme" choice, and a confirmation that quotes the card text and the full recipient address back.
- Errors are in plain Danish and appear next to the field or the button.

## Limits of this run

- This was an agent, not Anders. Trust is a feeling, and the agent can only reason about what such a person would probably notice. How bad "fekdesign" or a hotmail address really feels needs a real person.
- **Stripe's card form did not show in headless Chromium.** Only the express buttons and the email field appeared, so the agent could not judge the real card or MobilePay flow, and payment was simulated with a webhook. Whether MobilePay appears on a real iPhone is unknown.
- **Shared database:** other persona agents and this agent's abandoned Stripe sessions created orders for the same days. Finding 2 (Saturday refused) is probably caused by that load. The inconsistency it exposes, where the calendar offers a day that checkout refuses, is real, but how often a real customer hits it depends on actual capacity.
- The comparison with Interflora and Euroflorist rests on general knowledge, not on visiting their sites.
- Emails (confirmation, pickup-morning mail) were not checked. Desktop and real-device rendering, speed on mobile networks, and screen-reader use were not tested.
