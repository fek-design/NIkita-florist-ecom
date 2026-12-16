# Agent walkthrough: rural, slow network (Lars)

**This was run by an agent, not tested with a person.** An AI agent played the persona in a real browser. Treat the findings as hypotheses to check with real users, not as test results.

## Persona and setup

- **Persona:** Lars, 45, a farmer outside Tuse, on a mid-range Android phone with weak 4G out in a field. He is practical and wants the facts fast: the price, the delivery fee, and when the bouquet arrives. If nothing seems to happen after a tap, he taps again.
- **Browser:** Playwright Chromium, viewport 360x800, `isMobile`, `hasTouch`, locale da-DK.
- **Throttling:** set through CDP on every page: `Network.emulateNetworkConditions` with latency 400 ms and 400 kbit/s both down and up, plus `Emulation.setCPUThrottlingRate` 4.
- **Method:** I drove the browser one step at a time, took a screenshot after each meaningful step, looked at it, and chose the next action from what was visible. Timings come from `Date.now()` around actions and from the Navigation, Paint, LCP and layout-shift performance APIs.
- **Important caveat:** the frontend was running as `next dev`. Development bundles are unminified and large: a cold home page moved about 1.1 MB, of which 829 KB was JavaScript. Routes are also compiled on their first request. The absolute seconds below are therefore **worse than production will be**. The *pattern* still holds on a slow phone: pages look ready long before they respond to taps, and the waits are silent.
- **Other agents shared the database:** several persona agents ran against the same local database at the same time. This most likely explains the "day full" result in task 2.
- **Payment simulated locally:** Stripe's hosted page never rendered its payment form under throttling (see finding 3). Payment was completed by sending a signed `checkout.session.completed` webhook, the same way `frontend/e2e/checkout.spec.ts` does it. The order confirmation was then read in Mailpit, as Lars would read it in his inbox.

## Load times measured (throttled)

| Page / action | Visible (text and buttons) | Usable (taps work) | Fully loaded |
|---|---|---|---|
| Home, cold | 1.3 s first paint | links work at once (native links) | hero photo done (LCP) 14.8 s; load event 24.5 s |
| Home, warm cache | about 1.2 s | not measured | 7.1 s |
| Home → "Se fra 250 kr." (occasion page, first visit) | loading skeleton after under 1 s | | page arrives after 21.4 s (includes dev compile) |
| Same, second visit | | 2.8 s | |
| Occasion page, cold, direct visit | 1.8 s | **23.7 s** (taps before then are dropped) | 20.9 s |
| Occasion page, warm cache | 1.8 s | **5.6 s** | 2.7 s |
| Delivery dates ("Henter ledige dage …") | | +2.3 s after the form | |
| Cart → checkout | 2.9–4.7 s | | |
| Betal → Stripe | redirect begins after 1.3 s | | Stripe load event about 60 s; **payment form never appeared** (waited over 3 minutes, including one reload) |

Layout shift: the home page and the cart had a CLS of 0. On the first visit to the occasion page, CLS was **0.33**: the footer jumped by about 0.33 at about 1.9 s while the skeleton was replaced.

## Task 1: "Which bouquet does the shop recommend this month, and what does it cost?"

- **Outcome:** success. **Steps:** 0 taps to answer (1 tap to see the sizes).
- **Path:** Home → "Månedens buket / Jul og advent / Se fra 250 kr." → occasion page (Lille 250, Mellem 350, Stor 500 kr.).
- **Think-aloud:** "The page shows up quickly, but the big picture is a beige box with a moving shine. Is it broken? … Now the photo is coming in from the top, a strip at a time (screenshot 02). 'Månedens buket – Jul og advent – fra 250 kr.' That's my answer, I can read it before the photo has even loaded. I tap 'Se fra 250 kr.' … I get a beige box and the footer, and nothing more for a long while (03). Was that my tap? I'd tap again here."
- **Issues:**
  - The loading wave in the photo frame works as intended (01). The home hero photo takes about 15 s and streams in from the top down (02), because it is a non-progressive JPEG.
  - The hero shows Nikita holding a basket bouquet. On the "Jul og advent" page the photo is a different, pink stand-in bouquet. Lars may wonder whether that is the same bouquet. This is a stand-in issue and should go away once the owner's own photos are in.
  - Several occasions show the same stand-in photo ("Jul og advent" and "Fødselsdag").

## Task 2: Birthday bouquet to the aunt in Holbæk, about 300 kr, Saturday, with a card. Pay.

- **Outcome:** success with difficulty. The order was paid (simulated locally), but for **Friday 11 Dec**, not Saturday, because Saturday was rejected at checkout. **Steps:** about 32 taps and inputs, including the recovery detour.
- **Path:** Home → Fødselsdag → Lille → Levering, 4300 → Anden dato → 12 Dec → add a card and type the greeting → Læg i kurven → Gå til kurven → Gå til betaling → fill in buyer and recipient details, "Stil den ved døren" → Betal → **"Dagen kan desværre ikke længere vælges. Vælg en anden dag."** → Tilbage til kurven → Ret levering → I morgen (Fri) → Læg i kurven → dialog "Ændre levering for hele kurven?" → Ja → **2 bouquets, 620 kr.** → cart → Fjern one → Gå til betaling (the form had kept its data) → Betal → Stripe.
- **Think-aloud:**
  - "Typing 4300 gives a green tick and 'Levering: 80 kr.' The line '250 + 80 = 330 kr. inkl. moms' is exactly what I want to know (04)."
  - "The calendar shows the 12th as open, so I pick it. Card text 44/200, fine. Total 350 with the card."
  - "I tapped Betal, and down by the button it now says the day can't be picked any more (05). But the calendar said it was open! And there's no date field on this page. Where do I change it?"
  - "Ret levering takes me back to the bouquet. The only button is 'Læg i kurven'. It asks whether to move the whole cart (06). Yes … and now there are TWO bouquets for 620 kr. (07). I only wanted to change the day."
  - "Stripe: it says 'Betal fekdesign 350,00 kr.' Who is fekdesign? I'm buying from Nikita. There are Apple Pay, Link and Klarna logos, but no MobilePay, even though the shop said MobilePay. And no card field appears at all (08). I've waited 3 minutes. I'd ring Nikita now."
- **Double tap on "Læg i kurven":** this was safe. The "Lagt i kurven" sheet and its backdrop appear within about 250 ms and catch the second tap. Even two taps 120 ms apart gave only 1 item.
- **Double tap on "Betal":** a second tap 0.7 s later did send a second `/api/checkout` POST. Both returned 409 because the day was full, so no duplicate order could be seen. With a 150 ms double tap on a working day, only one request (201) was sent and the redirect started at 1.3 s. In the 409 case the button stayed active, with no busy state after the first tap.
- **Confirmation email** (Mailpit): clear and complete: order number, lines, total 350 kr., "Levering fredag 11. december i løbet af dagen", recipient, what to do if nobody is home, and the card text. It has no link to the order page and no time window for the delivery.

## Task 3: Bouquet for a bisættelse on Friday, picked up in the shop. When can you pick it up?

- **Outcome:** success (stopped at Stripe as instructed). **Steps:** about 8 taps.
- **Path:** Home → Bisættelse → Afhent i butikken → I morgen (Fri 11 Dec) → time slot 9–10 → Læg i kurven → Gå til kurven → Gå til betaling (name, email and phone were remembered) → Betal 400 kr. → Stripe.
- **Answer Lars got:** pickup on Friday in hourly slots from 9–10 to 17–18 (09), "Om morgenen får du en e-mail med tidspunkt og adresse."
- **Think-aloud:** "I tapped 'Afhent i butikken' and nothing happened. Still on Levering. Tap again … now it works." In a controlled re-run, a tap made the moment the button was visible (1.8 s) was **silently ignored**. Taps only started to work at 23.7 s on a cold visit and at 5.6 s on a warm one.
- **Issue:** the Hjælp page says "Til en bisættelse leverer vi senest det tidspunkt, du skriver ved bestillingen". With delivery chosen on the Bisættelse page, there is no field for that time, only "Ønsker til buketten". I did not check whether checkout asks for it.

## Task 4: Kalundborg (4400): delivery possible, cost, alternative, phone and opening hours

- **Outcome:** success. **Steps:** about 4 taps plus typing the postcode.
- **Path:** the menu has no delivery or shipping entry, so Lars opened a bouquet (Bare fordi), typed 4400, and got "Vi leverer ikke til 4400. Vælg afhentning i butikken i stedet." with a button "Hent i butikken i Tuse i stedet" (10). The phone number (+45 28 25 74 13, a working `tel:` link) and "Åbent mandag–lørdag 9–18" are in the "Besøg Nikita" section on the home page. The footer has the phone but not the opening hours. Hjælp → "Hvad koster levering?" gives "80 kr. i Holbæk og omegn".
- **Think-aloud:** "A clear no, and it tells me what I can do instead. Good. But what is 'Holbæk og omegn'? Does it include Svinninge or Jyderup? I have to type postcodes one at a time to find out. The first time I tapped the menu, it didn't open either (the tap came before the page was interactive)."

## Findings

| # | Issue | Where | Evidence | Severity (0–4) | Suggested fix |
|---|---|---|---|---|---|
| 1 | Buttons are visible long before they work. Taps before hydration (radio buttons, the menu) are silently dropped: on a cold visit, 1.8 s visible versus 23.7 s usable; warm, 5.6 s. Lars thinks the site is broken. | Occasion page, header menu | Task 3 re-run; 03 | 3 | Measure on a production build first. Then cut client JS on the occasion page. Make critical choices work without JS (native radios inside a `<form>`), or show a clear "indlæser" state until hydration. |
| 2 | The calendar offers Saturday 12 Dec, but checkout rejects it as `day_full` (409). The error appears only at "Betal", after the whole form is filled in, and checkout has no way to change the date. The dates API still listed 12 Dec afterwards. | Calendar → Betaling | 05 | 3 | Make `/api/delivery/dates` respect capacity, or check capacity when the day is picked. Put a "Skift dag" control next to the error on checkout. |
| 3 | Under throttling, Stripe's hosted checkout loaded for about 60 s and then never showed the payment methods or card form (waited over 3 minutes, including a reload). An unthrottled context showed them in 2.4 s. | Stripe Checkout | 08 | 3 (to verify on a real phone) | Test on a real slow device. If it reproduces, consider an embedded or lighter payment step, and tell the user before the redirect that the payment page can take a while. |
| 4 | Using "Ret levering" to change the day adds a **second** bouquet instead of changing the first (620 kr. for 2). Lars must notice this and remove one himself. | Cart → Ret levering → Læg i kurven | 06, 07 | 3 | Make "Ret levering" edit the cart's delivery in place (a button such as "Gem ændring"), not re-add the item. |
| 5 | Stripe shows the merchant as "fekdesign", not Nikita Nielsen. | Stripe Checkout | 08 | 2 | Set the business or statement name in the Stripe account (hand-over item). |
| 6 | MobilePay is promised in the shop ("Du betaler med MobilePay eller kort") but did not appear on Stripe. Apple Pay, Link and Klarna were shown instead. This may be a test-mode limitation. | Cart, checkout, Stripe | 08 | 2 | Check the payment-method settings in the Stripe account. Hide Klarna and Link if they are not wanted. |
| 7 | Tapping "Se fra 250 kr." on a cold visit shows a skeleton for about 20 s (dev compile plus slow network). The skeleton looks right, but Lars gets no sign that the page is still coming. | Home → occasion page | 03 | 2 (dev inflated) | Check in production. Consider a progress indicator at the top of the page during navigation. |
| 8 | Layout shift of 0.33 when the occasion skeleton is replaced (the footer jumps). | Occasion page, first visit | CLS measurement | 1 | Give the skeleton the height of the real content. |
| 9 | The "Betal" button stays active after the first tap when the request fails fast. A second tap sent a second checkout POST. | Betaling | Task 2 | 1 | Disable the button and show "Sender dig til betaling …" until the response arrives, including on errors. |
| 10 | "Holbæk og omegn" is not defined anywhere. Lars has to try postcodes one at a time. | Occasion page, Hjælp | 10 | 1 | List the postcodes or towns delivered to on Hjælp and next to the postcode field. |
| 11 | The opening hours appear only on the home page, not in the footer. There is no delivery or shipping entry in the menu. | Footer, menu | Task 4 | 1 | Add the opening hours to the footer's contact block. |
| 12 | The help text promises a delivery time ("senest det tidspunkt, du skriver") that the Bisættelse delivery form does not ask for (checkout not checked). | Hjælp vs Bisættelse | Task 3 | 1 | Add the field, or align the copy. |
| 13 | The calendar allows 24, 25 and 26 Dec (and 1 Jan) as delivery days. | Calendar | Task 2 | 1 (business check) | Confirm with Nikita and block holidays if needed. |
| 14 | "Buketter 270 kr." in the cart summary includes the 20 kr. card. | Cart | Task 2 | 0–1 | Label it "Buketter og kort", or put the card on its own line. |

## What worked well

- **Text first:** the facts (name, price, sizes, delivery fee) are readable after about 1.3 s, long before the photos. On a slow line, Lars can answer task 1 without waiting for an image.
- **Loading wave:** the photo frames show a beige frame with a moving wave, then the photo, with no layout shift on the home page (CLS 0). The frames keep their size.
- **Price transparency:** after the postcode, the form shows the full sum "Lille 250 kr. + kort 20 kr. + levering 80 kr. = 350 kr. inkl. moms". This is exactly what a facts-first buyer wants.
- **"Not delivered" message:** clear, with a one-tap alternative ("Hent i butikken i Tuse i stedet").
- **Double tap on "Læg i kurven":** safe. The sheet and backdrop catch the second tap, and only 1 item was added even at 120 ms between taps.
- **Data is remembered:** checkout kept the buyer and recipient details through the detour back to the cart, and remembered name, email and phone for the next order.
- **Pickup:** the hourly slots are easy to scan, and Friday morning was available.
- **Confirmation email:** complete and in plain Danish.

## Limits of this run

- This was an agent, not Lars. An agent does not get impatient, cannot feel signal drop-outs, and its "tap again" is scripted, not spontaneous.
- The frontend ran as `next dev`. JavaScript size and first-visit route compilation inflate all the cold-load numbers. The measurements need repeating on a production build (`next build && next start`) and ideally on a real mid-range Android phone over real weak 4G.
- CDP CPU and network throttling is an approximation. The Stripe failure (finding 3) may partly be an emulation artefact with cross-origin iframes. It must be verified on a real phone before acting on it.
- The local database was shared with other agents creating orders at the same time. "Day full" for Saturday was probably caused by their orders, but the mismatch between the calendar and checkout is real either way.
- The card payment was not entered on Stripe. Payment was simulated locally with a signed webhook, so the redirect back to the order page and the clearing of the cart after a real payment were not observed.
- Visual taste, trust in the photos and emotional fit for a funeral order cannot be judged by an agent.
