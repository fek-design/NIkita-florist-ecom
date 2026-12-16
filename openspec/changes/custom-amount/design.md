# Design: custom-amount

## Context

See proposal.md for the why. Today a size is a `tier` enum (`lille`, `mellem`, `stor`) shared by `occasion_tiers` and `order_lines`. `backend/src/orders/pricing.ts` prices each line from the catalogue and ignores any amount the browser sends. The till (`backend/src/admin/till.ts`) and the web checkout both go through that pricing. The cart (`frontend/src/lib/cart-store.ts`) stores `tier` per line and refreshes prices from the catalogue when opened.

## Goals / Non-Goals

**Goals:**
- One rule for the bounds, enforced on the server, shown the same way in the shop and the till.
- No change to how sizes work for the three fixed tiers.

**Non-Goals:**
- An on/off setting (open question below).
- Different minimums per channel. The till uses the same bounds as the shop.

## Decisions

**1. A line's size becomes `lille | mellem | stor | eget`, on order lines only.**
A new enum `line_size` for `order_lines`, with the three tier values plus `eget`. A migration converts the column, and existing rows keep their value. `occasion_tiers` keeps the `tier` enum, so an occasion can never get an "eget" tier row.
- *Rejected:* adding `eget` to the shared `tier` enum. Every `Record<Tier, …>` and the occasion-tier table would then have to exclude it by hand.
- *Rejected:* a nullable `tier` plus a `custom` flag. Two columns describing one fact, with a check to keep them in step.

**2. The request carries the amount only for `eget`.**
A line is `{ occasion, size: "eget", amountOere }`. The server accepts it if `amountOere` is a whole number of kroner (`% 100 === 0`), at least the occasion's current Lille price, and at most `MAX_CUSTOM_AMOUNT_OERE`. Otherwise it is a new pricing problem, `custom_amount_out_of_range`, which the route turns into Danish text. For the three tiers, any amount in the request is still ignored (the existing "tampered price" test stays).

**3. The ceiling is a constant, 5.000 kr.**
`MAX_CUSTOM_AMOUNT_OERE = 500_000` in `pricing.ts`, returned with each occasion so the forms can show it. It guards against typing errors (an extra zero) and keeps an unusual order on the phone with Nikita. *Opinion*; the value is Felix's to set (open question).

*Superseded on 14 Dec by 3b; kept as the record of the first build.*

**3b. The owner sets the ceiling; the till has none (Felix, 14 Dec).**
`shop_settings.custom_amount_max_oere` (integer, not null, default 500 000), edited as "Højeste eget beløb" on the Levering page under the switch "Eget beløb i shoppen". It replaces the constant for webshop orders. The till ignores it, as it already ignores the switch: Nikita types the amount herself at the counter, so the typing-error guard does not need to hold there.
- Saving: whole kroner, from 100 kr. to 100.000 kr. (the upper bound only stops a typing error in the setting itself). A ceiling below the highest current Lille price is refused, naming the occasion ("Loftet skal mindst være 300 kr., som er Lille-prisen for Bryllup").
- If Lille later rises above the ceiling for an occasion, the shop hides "Eget beløb" on that occasion instead of offering a choice nobody can use. The field starts at Mellem's price, or at the ceiling if Mellem is higher.
- The occasion response carries the shop's ceiling. The till's response carries no ceiling, and the till form only checks the minimum.
- *Rejected:* a ceiling per occasion. One number is easier for Nikita to keep in her head, and nobody has asked for different ceilings per occasion.
- *Rejected:* removing the ceiling from the shop as well. It guards against an extra zero on a paid order (decision 3); Felix kept it for the shop.
- The 100–100.000 kr. range and the hidden choice are *opinion*. Felix may change them.

**4. The photo is Mellem's.**
Mellem is the starting value and the size the page opens on (photo-direction: cards show Mellem). The line stores no photo of its own; the cart reads the occasion's Mellem photo, as it does for a Mellem line.

**5. The occasion page: a fourth choice in the same group.**
"Eget beløb" sits after Stor in the size choice group (one radio group, so the keyboard and screen-reader behaviour stays the same). Choosing it shows a text field with `inputmode="numeric"` and a "kr." suffix, prefilled with Mellem's price, and "Mindst 250 kr." under it (meta role). Errors show on adding, next to the field (the pattern the checkout already uses). **This is a proposal until Felix's Figma frame exists**: the placement and look are his call (CLAUDE.md). The pattern follows Baymard on inline validation and the form patterns already on the page.

**6. The cart keeps the buyer's amount.**
A line stores `size: "eget"` and `amountOere`. On refresh, the amount is kept. If it is below the current Lille price, the line is marked and left out of the total until changed ("Ret" opens the line filled in, as built on 10 Dec). Old carts without `size` read their `tier` as before.

**7. Text everywhere is "Eget beløb".**
Slip, morning sheet, emails, order page, the Stripe line item ("Fødselsdag · Eget beløb") and monthly figures. The monthly email counts custom-amount bouquets as their own row, which gives the success measure in proposal.md.

**8. Capacity needs no change.**
`counting(now)` counts orders, not sizes, so a custom-amount bouquet already counts like any other.

## Risks / Trade-offs

- [A buyer enters a very high amount by mistake] → the ceiling, and the amount on the add button and the checkout summary before paying.
- [Nikita gets a budget she cannot meet on the day] → the same as a phone order today. The wish field ("Ønsker til buketten") lets the buyer say what they want. Her refund route stays.
- [Price rises leave old carts below the minimum] → decision 6. The line is never silently repriced.
- [One more choice on a busy page] → the usability test task in proposal.md. If people stall on four choices, the field could move behind a link ("Har du et bestemt beløb?"). That would be Felix's variant.

## Migration Plan

One Drizzle migration: create `line_size`, alter `order_lines.tier` to it via a text cast, and rename the column to `size` only if Felix wants the clearer name (it touches every query; default: keep `tier`). Rollback: the reverse cast is safe while no `eget` rows exist.

## As built (10 Dec)

Process note: [2026-12-10-custom-amount](../../../docs/process/2026-12-10-custom-amount.md). Decision log: DD-73.

Deviations from the decisions above, and why:
- **The request keeps the name `tier`**, with `tier: "eget"` plus `amountOere`, instead of `size`. The column also keeps `tier` (the Migration Plan default). Renaming would touch every query and both apps for no change in behaviour.
- **Cart lines keep the amount in `unitPriceOere`**, the field every line already has, instead of a separate `amountOere`. A line below a raised minimum gets `belowMinimumOere` (the new minimum) and is left out of the total; checkout refuses to pay while any line is marked. Old carts read unchanged.
- **The error shows when the field loses focus**, and the add button stays disabled while the amount is out of range, instead of only on adding. Same inline pattern, earlier (Baymard: inline validation after the field is left).
- **The till has no "kr." suffix** on the field: the till's inputs have none elsewhere, and the hint "Mindst 250 kr." says the unit.
- **The order confirmation page** shows "Eget beløb 425 kr.", because "Eget beløb" alone does not say what was bought.

- **Felix, 10 Dec (after the build):** ceiling 5.000 kr. kept; label "Eget beløb" kept; a switch "Eget beløb i shoppen" on the Levering page (`shop_settings.custom_amount_enabled`, migration 0021, on by default), for the webshop only: checkout refuses `eget` with `custom_amount_off` when it is off, the till ignores it. The hint "Mindst X" under the field is removed (the choice says "Fra X"); the shop's label is "Beløb".

- **Felix, 14 Dec:** the ceiling becomes a setting for the shop only, and the till gets no ceiling (decision 3b).

## Open Questions

(Answered 10 Dec, see "As built": the ceiling, the switch, the label. Felix's frame is still open.)


- The ceiling: 5.000 kr., or another value?
- Should Nikita be able to turn the custom amount off, shop-wide or per occasion? The lo-fi had a shop-wide switch. Default: always on.
- The label: "Eget beløb" (lo-fi wording) or something like "Vælg selv beløb"?
- Felix's Figma frames for the occasion page and the till with the fourth choice open.
