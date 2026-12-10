# Custom amount ("Eget beløb"), 10 Dec 2026

Change: [openspec/changes/custom-amount](../../openspec/changes/custom-amount/) · Decision: DD-73 in [design-decisions.md](../design-decisions.md)

## Goal

Let a buyer, and Nikita at the till, choose an amount instead of a size: the way her phone sales already work ("a birthday bouquet for about 450 kr."). It was in the lo-fi back office (screen 6) and never built.

## Inputs

- Felix, 10 Dec: shop and till; the minimum is the occasion's Lille price; the field starts at Mellem; no special capacity rule ("people have to pay and can't just reserve").
- The proposal and design of the change (written earlier the same day).
- Existing code: pricing ignores any amount the browser sends; sizes are a `tier` enum on `occasion_tiers` and `order_lines`; the cart refreshes prices from the catalogue.
- Baymard on inline validation; the form patterns already on the occasion page (choice buttons, hint under a field, error colour).

## Options considered

| Option | Verdict |
|---|---|
| Rename `tier` to `size` everywhere, as the design said | Rejected while building: touches every query and both apps for no change in behaviour. Kept `tier`, extended its values |
| A separate `amountOere` per cart line | Rejected: every line already has `unitPriceOere`; a custom line simply sets it. A flag `belowMinimumOere` marks lines a later price rise has overtaken |
| Show the error only on "Læg i kurven" | Rejected: the button would be enabled for a price the server will refuse. The error shows when the field is left, and the button stays disabled |
| A slider, or preset budget chips | Rejected (*opinion*, backed by the problem statement): the buyer arrives with a number |
| Hide the field behind "Har du et bestemt beløb?" | Kept as a variant for Felix if the usability test shows four choices slow people down |

## What was built

- **Backend** (commit d5f6512f): enum `line_size` (migration 0020); `customAmountOk` (whole kroner, ≥ Lille, ≤ 5.000 kr.); problem `custom_amount_out_of_range`; "Eget beløb 425 kr." on Stripe, both emails, the slip and the morning sheet; the monthly email counts these bouquets as their own row; occasion and till responses carry the ceiling.
- **Shop**: a fourth, full-width choice under the sizes; the field `#eget-beloeb` with "kr." after it and "Mindst X" under it; the size line under the button reads "Eget beløb 425 kr. + levering 80 kr. = 505 kr. inkl. moms"; "Ret" from the cart restores the typed amount; cart and checkout show the line, and checkout refuses to pay while a line sits below a raised minimum.
- **Till**: the same choice and field; "Registrér salg · 425 kr."; the receipt message and the phone order's step 2 say "eget beløb".
- **Confirmation page**: "Eget beløb 425 kr.", since "Eget beløb" alone does not say what was bought.
- Shared values (`SIZE_NAME`, `customAmount`) live in `frontend/src/lib/sizes.ts`, because `catalog.ts` imports server code and client components must not pull it in. Found when the first client import was written; fixed before it shipped.

## Checks

- Backend: 275 tests, including pricing bounds, checkout, the till's slip ("FØDSELSDAG · EGET BELØB 425 KR."), the monthly row, and capacity (an "eget" bouquet fills a pickup slot like any other).
- Frontend: 69 unit tests (the parser: "1.250 kr." reads, "425,50" and "fire" are refused, 299 below a 300 minimum is refused, 5001 is over the ceiling); `next build` clean; lint and typecheck clean.
- e2e (Playwright, phone): shop, Bisættelse: Eget beløb prefilled 400, 250 refused with the message and a disabled button, 425 reaches the cart at 505 kr. with delivery. Till: "I butikken nu", Fødselsdag, 1 refused, "Registrér salg · 425 kr." registers. Full suite: 32 passed, 1 skipped (sign-in with real owner credentials).
- Screenshots: [shop](../design/proposals/2026-12-10-custom-amount-shop.png), [shop, too low](../design/proposals/2026-12-10-custom-amount-shop-too-low.png), [till](../design/proposals/2026-12-10-custom-amount-till.png). The first take had the Next.js dev badge over the field and "fra" in lower case on the till against "Fra" in the shop; both fixed and retaken.

## Open questions

- Felix: the frame (task 1.1), the ceiling, the label, an on/off switch for Nikita.
- The slip on paper (80 mm and A4) with a long occasion name: checked as text in tests, not printed.
- The usability task with a budget goes into the kit once `docs/usability-test-kit` and this branch are both merged.

## Second round, the same evening (Felix's review)

Felix: "it doesn't make sense that it says custom amount and then the input field and then under the input field it says kr. again, i think 5000 is alright, eget beløb not the second option, yes it should be toggleable."

- The "Mindst 300 kr." line under the field repeated the choice's "Fra 300 kr.", and the label "Beløb i kroner" repeated the "kr." after the field. Removed the line (an error still shows there) and shortened the shop's label to "Beløb". I read "under the input field it says kr." as the hint line; the label change covers the other reading.
- The switch: `custom_amount_enabled` on the settings row (migration 0021), a `Switch` row on the Levering page in the pattern of "Levering samme dag". Webshop only: the pricing gets the flag from the settings, and the till overrides it to true. Rejected: a switch per occasion (nobody asked; one more control per occasion), and switching the till too (Nikita is the one typing there).
- Checks: backend 278 tests (new: pricing refuses `custom_amount_off`, checkout refuses when off, till sells when off); e2e: switch off in the back office, the shop shows no "Eget beløb", switch on, it is back.
- Correction from Felix: he meant the "kr." after the field, not the hint. Removed it too; the field stands alone under "Beløb". My reading of his first note was wrong, and the hint line it removed stays removed.
