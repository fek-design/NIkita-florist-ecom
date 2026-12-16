# Proposal: custom-amount

## Why

**Problem.** Nikita's main sale is a phone call: the customer names an occasion and a budget, and she designs the bouquet (Felix's finding, 11 Nov; [back-office wireframes](../../../docs/process/2026-11-12-back-office-wireframes.md)). The shop and the till only offer the three fixed sizes, so a customer who wants to spend 425 kr., or 800 kr. on a funeral, has to pick a size that does not match, or ring her. The lo-fi back office had "Kunden må skrive eget beløb" with a minimum (screen 6), but it was never built. Photo-direction listed it as a separate change.

**Conclusion (Felix, 10 Dec).**
- A custom amount in both places, the shop and the till.
- The minimum is the occasion's Lille price. The amount starts at Mellem's price.
- It counts like any other order: one bouquet, one place in the day's capacity. No extra limit. Customers pay up front and cannot just reserve, so their own judgement keeps the amounts sensible.

**Success measure.**
- In the usability test, a participant with a budget task ("you want to spend about 450 kr. on a birthday bouquet") finds the custom amount and adds the bouquet without help.
- A custom amount below Lille's price can never be ordered, whatever the browser sends (a backend test).
- After launch: the share of web orders with a custom amount, read from the monthly sales email. If it is high, the three sizes are pitched wrong.

## What Changes

- **A fourth choice on the occasion page:** "Eget beløb" after Lille, Mellem and Stor. Choosing it shows an amount field in whole kroner, filled with Mellem's price, with the minimum stated ("Mindst 250 kr."). The add button shows the amount.
- **The same choice on the till.**
- **The price comes from the buyer, within bounds the server enforces.** The amount must be whole kroner, at least the occasion's current Lille price and at most a ceiling. Everything else about the price stays on the server (delivery fee, card price).
- **One more kind of order line:** the line records "Eget beløb" instead of a size, with the amount as its price. The cart, checkout, confirmation, emails, slip, morning sheet, back-office order page and monthly figures show "Eget beløb" and the amount.
- **Photo:** a custom-amount line shows the occasion's Mellem photo, the same as the page it was chosen on.
- **The owner sets the shop's ceiling (Felix, 14 Dec).** A field "Højeste eget beløb" on the Levering page, next to the switch "Eget beløb i shoppen", replaces the fixed 5.000 kr. It starts at 5.000 kr. The ceiling applies to the webshop only: **the till has no ceiling**, because Nikita is at the counter and sees what she types.
- **Cart refresh:** if the occasion's Lille price has risen above a stored custom amount, the cart marks the line and asks for a new amount instead of silently changing it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `catalog`: occasions offer a custom amount as well as the three tiers, with Lille's price as the minimum.
- `storefront`: the occasion page and the cart offer and show the custom amount.
- `orders`: "Prices come from the server" gains a bounded exception for the custom amount. Capacity counts a custom-amount bouquet like any other.
- `back-office`: the till offers the custom amount.
- `order-printing`: the slip and morning sheet show "Eget beløb" and the amount.

## Impact

- **Database:** a migration so an order line can be a custom amount (design.md, decision 1). A second migration adds the shop's ceiling to `shop_settings` (design.md, decision 3b).
- **Backend:** order validation, the till route, emails, the slip and morning-sheet renderers, monthly figures. Tests for the bounds.
- **Frontend:** the order form, the cart store and view, checkout summary, confirmation page, the till, the back-office order page.
- **Design:** the fourth choice and its field are new on two screens. Felix designs them in Figma before the build (CLAUDE.md: Felix decides). Until then they are a proposal.
- **Out of scope:** an on/off setting per shop or per occasion (open question), several custom-amount lines in one order (the cart holds one bouquet today), a custom amount for delivery-free campaigns.
