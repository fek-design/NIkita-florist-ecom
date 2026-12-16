# Agent walkthrough: keyboard-only, desktop (Sofie)

**This is an agent walkthrough, not a human test.** An AI agent played the persona and drove a real browser. The findings show where to look. They do not replace a test with a real keyboard user.

## Persona and setup

- **Sofie, 29**, a designer in Copenhagen. A wrist injury means she uses only the keyboard on her laptop: Tab, Shift+Tab, Enter, Space, the arrow keys and Escape. No mouse, no trackpad.
- **Viewport** 1280×800, `isMobile: false`, `hasTouch: false`, locale da-DK, Chromium (Playwright), on the local dev servers (`localhost:3000` / `:4000`). Network: local, no throttling.
- **Method:** a long-lived Playwright page driven only with `page.keyboard`; no `page.click` anywhere. After every Tab the agent logged `document.activeElement` (tag, text, `aria-label`, role), whether it matched `:focus-visible`, its computed outline and box-shadow, and its position. It took a screenshot after each meaningful step and looked at it before deciding the next key. A few times the agent miscounted Tabs and overshot (a real user would too). Those slips are not counted as findings.
- **Payment:** on Stripe's hosted page, which is out of scope for keyboard judgement. Payment was simulated locally with a signed `checkout.session.completed` webhook, as `frontend/e2e/checkout.spec.ts` does. Not a usability finding.

## Task 1: "Which bouquet does the shop recommend this month, and what does it cost?"

**Outcome: success.** Steps: 0 keystrokes (the answer is visible on load). Answer: *Jul og advent*, "Se fra 250 kr.".

Think-aloud: *"It says Månedens buket, Jul og advent, from 250 kr. Done before I touched a key. First Tab shows a 'Gå til indhold' skip link, top left. Good sign."* ([skip-link.png](keyboard-only-desktop/skip-link.png))

Skip link: the first Tab reveals "Gå til indhold" with a clear ring. Enter moves to `#indhold`, and the next Tab lands on "Se fra 250 kr.", past the header. It works.

Front-page tab order: skip link → menu → logo → cart → "Se fra 250 kr." → 4 occasion cards → "Se alle" → Besøg Nikita (address, phone) → footer (email, phone, address, Hjælp, Handelsbetingelser, Privatlivspolitik). This order is logical and matches the visual order. Ring visible on every stop.

**Layout at 1280** ([front-1280.png](keyboard-only-desktop/front-1280.png)): the hero is **not split**. It is a full-width photo band 364 px tall, with "Månedens buket / Jul og advent / Se fra 250 kr." stacked under it on the left and the right two-thirds of that band empty. The same holds at 1440 and 1600. The latest commit on the branch (56795624, "Desktop hero splits: a square photo in 7 columns beside Månedens buket") describes a split, so either the running dev server is not serving that code or the split does not trigger at these widths. Worth checking. Below the hero, the 4-card occasion row and the photo + "Besøg Nikita" two-column section read well at 1280.

## Task 2: "Aunt in Holbæk, birthday Saturday, ~300 kr., delivered to her, with a card. Pay."

**Outcome: success with difficulty.** About 130 keystrokes, including about 60 to recover from a rejected delivery day. Ordered Fødselsdag · Lille 250 + card 20 + delivery 80 = **350 kr.** But it is delivered **Friday 11 Dec, not Saturday**, because Saturday was rejected at payment. Order no. 1122, payment simulated locally.

Path: front → Tab×7 to the Fødselsdag card → Enter → product page → size, delivery, postcode, date, card → Læg i kurven → sheet "Gå til kurven" → cart → Gå til betaling → form → Betal → **error** → back to cart → Ret → product again → re-add for Friday → "Ændre levering for hele kurven?" → cart now has **two** bouquets → Fjern one → checkout → Betal → Stripe → (simulated) → order page.

Think-aloud excerpts:
- *"I pressed Enter on the Fødselsdag card, the page changed, I press Tab… and I'm in the footer on the email link? The page scrolled all the way down past the form."* ([tab-after-navigation-lands-in-footer.png](keyboard-only-desktop/tab-after-navigation-lands-in-footer.png)) The same thing happened on the way into checkout: the first Tab went to the footer email, 7 stops from the end of the page.
- *"Sizes: each of Lille / Mellem / Stor is its own Tab stop. Arrow keys do nothing. Fine, Tab-Space works."*
- *"Postcode: typed 4300, a green tick says 'Vi leverer til 4300 Holbæk. Levering: 80 kr.' Nice, I didn't have to leave the field."*
- *"Anden dato: Enter opens a calendar and focus jumps straight to the first free day. Arrow right is Saturday 12. Enter, and it closes and shows 'lør. 12. dec.' on the button. Escape returns me to the button. This is the best control on the site."*
- *"'+ Tilføj et kort', Enter… where did focus go? Nothing is outlined. One more Tab and I'm in the card textarea."* (Focus drops to `<body>` when the button is replaced by the field.)
- *"Læg i kurven is focused, I think. The dark button just looks a hair bigger."* ([dark-button-focused.png](keyboard-only-desktop/dark-button-focused.png) vs [dark-button-unfocused.png](keyboard-only-desktop/dark-button-unfocused.png))
- *"Checkout: pressed Betal on an empty form. Focus went to Navn, and every missing field says what's wrong right under it. Very clear."* ([checkout-errors.png](keyboard-only-desktop/checkout-errors.png))
- *"Filled everything, Betal 350 kr… red text: 'Dagen kan desværre ikke længere vælges. Vælg en anden dag.' Where am I now? Nothing is focused; Tab goes to the footer. And there's no link to change the day here."* ([day-rejected-at-pay.png](keyboard-only-desktop/day-rejected-at-pay.png))
- *"Back to the cart, 'Ret' on Levering. That opened the product page empty: size back to Mellem, no postcode, no card text. The calendar still offers Saturday 12 as free."*
- *"Re-entered everything for Friday, Læg i kurven, a dialog asks to move the whole cart. Yes. Now the cart has TWO Fødselsdag · Lille, 620 kr. I only wanted to change the day."* ([ret-duplicates-bouquet.png](keyboard-only-desktop/ret-duplicates-bouquet.png))
- *"Fjern on the first one: focus moves to the next 'Fjern'. One Enter too many and the cart is empty."*
- *"The checkout remembered all my details. Good. Stripe: merchant is 'fekdesign', and there's no MobilePay even though the shop promised 'MobilePay eller kort'."*

## Task 3: "Funeral on Friday: bisættelse bouquet, pick it up yourself. When can you pick it up?"

**Outcome: success.** About 45 keystrokes, stopped on the payment page. Answer: **Friday 11 Dec**. The agent chose the 9–10 slot (slots run hourly 9–18), at Tuse Byvej 94, 4300 Tuse.

Path: menu (Tab×2, Enter) → Tab×5 to "Bisættelse" → Enter → Tab×6 to "Afhent i butikken" → Space → Shift+Tab×3 to "I morgen" → Space → 9 time slots appear → Shift+Tab to "9–10" → Space → Tab×11 to Læg i kurven → Enter → "Gå til kurven" → cart shows "Afhentning, fredag 11. december, kl. 9–10, Gratis" → Gå til betaling.

Think-aloud:
- *"The menu opens as a full-screen list. Focus stays on the X, Tab walks through the links, Escape closes and puts me back on the burger. Choosing a link from the menu put focus on the burger on the new page, so Tab order started at the top. That's how it should be everywhere."*
- *"Afhent: the text says 'Hent gratis i butikken på Tuse Byvej 94… Vælg dag og tidspunkt'. Picked tomorrow, nine time buttons appear. Each is a Tab stop, so from 9–10 to Læg i kurven is 11 Tabs."* ([pickup-slots.png](keyboard-only-desktop/pickup-slots.png))
- *"Checkout for pickup only asks name, email, phone. The summary says 'Afhentning i butikken kl. 9–10, fredag 11. december' but not where; I have to remember Tuse."*

## Task 4: "You live in Kalundborg (4400). Can they deliver, what does it cost? If not, what instead? Phone and opening hours."

**Outcome: success.** About 15 keystrokes for delivery, about 15 more for the hours.

- Product page, Tab to "Postnummer eller by", type 4400: *"Vi leverer ikke til 4400. Vælg afhentning i butikken i stedet."* in red under the field, plus a button "Hent i butikken i Tuse i stedet", which is the next Tab stop. Typing "Kalundborg" gives the same answer. The message is in a polite live region and tied to the field with `aria-describedby`. ([kalundborg.png](keyboard-only-desktop/kalundborg.png))
- Pressing "Hent i butikken i Tuse i stedet" switches to pickup, but focus drops to `<body>` again (the button disappears).
- Phone: in the footer on every page (+45 28 25 74 13). Opening hours: **only** in the front page's "Besøg Nikita" section ("Åbent mandag–lørdag 9–18"). They are not in the footer, and the Hjælp FAQ answer is not a direct hit. The menu's "Besøg Nikita i Tuse" scrolls there, but focus goes back to the menu button, so the next Tab starts at the logo at the top, not at the section.
- Delivery area: the copy says only "Holbæk og omegn". Sofie could not tell which postcodes count without trying them.

## Keyboard summary (the persona's questions)

| Question | Answer |
|---|---|
| Skip link? | Yes. First Tab, visible, works. |
| Focus order logical? | Within a page, yes, it follows the visual order everywhere. **Across pages, no:** after a link inside the page (card → product, cart → checkout) focus is left on `<body>` and the next Tab continues from the old element's DOM position, often the footer. Menu links do it right. |
| Focus rings always visible? | On light elements yes, consistently (`:focus-visible`, 2 px dark + 2 px cream box-shadow). **On dark filled elements, effectively no:** the dark ring merges with the button and the cream ring with the page. Affected: Læg i kurven, Gå til betaling, Betal, "Se fra 250 kr.", "Ja, flyt hele kurven", and the selected size, Levering/Afhent and day choices. |
| Every control operable? | Yes: sizes, delivery/pickup, postcode combobox (arrows + Enter, Escape closes), calendar (arrows, Enter, Escape), time slots, card and wish fields, checkout form, native radios and checkbox, cart +/−/Fjern/Ret, menu, help accordions. The custom radio groups need Tab rather than arrows. |
| Errors announced near the field? | Yes. Checkout errors sit under each field with `aria-invalid` and `aria-describedby`, focus moves to the first invalid field, and postcode feedback uses a live region. Exception: the "day can no longer be chosen" error appears above Betal with `role="alert"`, but focus is lost and there is no way to fix it from there. |
| Focus traps? | None found. The add-to-cart sheet, the confirm dialog and the menu hold focus while open and release it with Escape. The calendar closes when focus leaves it. |

## Findings

| # | Issue | Where | Evidence | Severity (0–4) | Suggested fix |
|---|---|---|---|---|---|
| 1 | After in-page link navigation, focus stays on `<body>` and the next Tab continues from the previous page's DOM position. On product and checkout pages the first Tab lands on the footer email and scrolls past the whole form. | Card → product; cart → checkout; "Ret" → product | [tab-after-navigation-lands-in-footer.png](keyboard-only-desktop/tab-after-navigation-lands-in-footer.png) | 3 | On route change, move focus to the page `<h1>` (tabindex −1) or to the `#indhold` target, as the menu already effectively does. |
| 2 | The focus indicator is almost invisible on dark filled buttons and selected choices: the dark inner ring sits against the dark fill and the cream outer ring against the cream page. | Læg i kurven, Gå til betaling, Betal, hero CTA, "Ja, flyt hele kurven", selected radio cards | [dark-button-focused.png](keyboard-only-desktop/dark-button-focused.png) / [dark-button-unfocused.png](keyboard-only-desktop/dark-button-unfocused.png) | 3 | Put the cream gap inside and the dark ring outside (`outline: 2px solid ink; outline-offset: 2px`, or swap the shadow order) so a dark ring always sits on the light page. Check against WCAG 1.4.11 / 2.4.13. |
| 3 | Saturday 12 Dec was offered and accepted on the product page, then rejected at "Betal" ("Dagen kan desværre ikke længere vælges"). Focus was lost, there was no link to change the day, the cart showed no warning, and the calendar still offered 12 Dec afterwards. Cause unknown; parallel agent runs may have filled the day's capacity, but the calendar never reflected it. | Checkout → Betal | [day-rejected-at-pay.png](keyboard-only-desktop/day-rejected-at-pay.png) | 3 | Show full days as unavailable in the calendar; on this error, focus the message and give a "Vælg en anden dag" control that edits the day in place. |
| 4 | "Ret" on the cart's Levering box opens an empty product page (size reset, no postcode, card text gone). Adding again creates a second line, so the buyer gets 2 bouquets for 620 kr. unless they notice and remove one. | Cart → Ret | [ret-duplicates-bouquet.png](keyboard-only-desktop/ret-duplicates-bouquet.png) | 3 | Make "Ret" edit the delivery (day, postcode) in place, or open the product in edit mode that replaces the line. |
| 5 | Focus drops to `<body>` when a button replaces itself: "+ Tilføj et kort", "+ Ønsker til buketten", "Hent i butikken i Tuse i stedet", and "Betal" when the day error appears. | Product page, checkout | Log (focus = BODY after Enter) | 2 | Move focus to the revealed field, the "Afhent" choice or the error message. |
| 6 | Custom radio groups (size, Levering/Afhent, day, 9 pickup slots) have one Tab stop per option and the arrow keys do nothing. They work, but they don't follow the ARIA radio pattern, and they are inconsistent with checkout's native radios, where arrows work. It takes about 23 Tabs from the top to Læg i kurven in the pickup flow. | Product page | [pickup-slots.png](keyboard-only-desktop/pickup-slots.png) | 2 | Roving tabindex: one Tab stop per group, arrows move and select, as the calendar already does. |
| 7 | The menu's anchor links ("Kontakt", "Besøg Nikita i Tuse") scroll to the section but leave focus on the menu button, so the next Tab starts at the top. | Menu | Log | 2 | Focus the target section (tabindex −1) after the jump. |
| 8 | Opening hours appear only in the front page's "Besøg Nikita" section, not in the footer or Kontakt. Delivery area is only "Holbæk og omegn", with no list. | Footer, product copy | [front-1280.png](keyboard-only-desktop/front-1280.png) | 2 | Add hours to the footer contact block; name the postcodes covered. |
| 9 | Stripe's page shows the merchant "fekdesign" and offers no MobilePay, although the shop says "Du betaler med MobilePay eller kort". This may be test-mode configuration. | Stripe Checkout | Screenshot in scratch run | 2 | Set the Stripe account's public business name; enable MobilePay, or change the copy until it is enabled. |
| 10 | After "Fjern", focus moves to the next line's "Fjern", so a second Enter empties the cart; no undo was seen. | Cart | Log | 1 | Move focus to the cart heading or the item count after removal, or offer "Fortryd". |
| 11 | Desktop layout: the hero is not split at 1280–1600 (a full-width band with empty space to the right of the text). The add-to-cart sheet stretches 1248 px wide. Checkout is one column with 1128 px fields and the order summary below the form. | Front, sheet, checkout | [front-1280.png](keyboard-only-desktop/front-1280.png) | 1 | Check that the hero-split build is what's served; cap the sheet and form width (about 560–640 px), and consider the summary beside the form at ≥1024. |
| 12 | The pickup checkout summary gives the time but not the pickup address. | Checkout (pickup) | Log | 1 | Add "Tuse Byvej 94, 4300 Tuse" to the pickup line. |

## What worked well

- **The skip link** is there, visible and functional.
- **The calendar** is exemplary: focus moves into it, the arrow keys move by day and week, Enter selects and returns focus to the trigger, Escape closes. Days have full Danish labels ("lørdag 12. december", "kan ikke vælges").
- **The postcode combobox**: suggestions open as you type, ArrowDown uses `aria-activedescendant`, Enter picks, Escape closes. The answer ("Vi leverer til 4300 Holbæk. Levering: 80 kr." / "Vi leverer ikke til 4400…") is in a live region and linked to the field, with an offered alternative.
- **Checkout validation**: focus goes to the first invalid field, and errors are inline, specific, `aria-invalid` and described. The form remembered Sofie's details when she came back.
- **"Læg i kurven"** is disabled with a plain reason underneath ("Vælg først et postnummer…").
- **Dialogs** (the add-to-cart sheet, "Ændre levering for hele kurven?") take focus, hold it, and Escape returns it to the trigger.
- **The menu** opens and closes with the keyboard, Escape returns focus, and links from it land focus at the top of the new page.
- **Help** uses native `<details>`, so Enter/Space toggle them.
- Product page at 1280: a clear two-column layout (photo left, choices right), with the price build-up stated in words before the button.

## Limits of this run

- An agent, not a person with a wrist injury: it cannot feel strain, fatigue or frustration, and its keystroke counts include its own miscounts.
- Focus visibility was judged from computed styles and screenshots in Chromium only. It was not checked with Windows High Contrast, Safari or Firefox, or with a screen reader. Live-region announcements were inferred from markup, not heard.
- The Saturday rejection may be caused by other agents' orders filling local capacity at the same time. The inconsistency (offered, then rejected, still offered) is real either way.
- Stripe's hosted page was not tested by keyboard; payment was simulated locally.
- Playwright's `keyboard.type` inserts non-ASCII characters (æ, ø) with `insertText`. When nothing was focused, that once put text into the last-focused field. That is a harness artefact and is not reported as a finding.
