# Tasks: custom-amount

## 1. Design first (Felix)

- [ ] 1.1 Felix draws the occasion page and the till with "Eget beløb" chosen and its field open (phone, and the occasion page at 1280), and settles the open questions in design.md: ceiling, label, on/off setting
- [x] 1.2 Decision-log entry for the custom amount (problem, conclusion, success measure, rejected variants), linked from this change

## 2. Data and pricing

- [x] 2.1 Migration: enum `line_size` (`lille`, `mellem`, `stor`, `eget`) for `order_lines`, existing rows unchanged; schema types updated
- [x] 2.2 `pricing.ts`: accept `size: "eget"` with `amountOere` within bounds (whole kroner, at least the current Lille price, at most the ceiling); new problem `custom_amount_out_of_range` with Danish text in the route
- [x] 2.3 Tests: accepted amount, below the minimum, above the ceiling, not whole kroner, an amount sent for a fixed tier still ignored, capacity counts a custom-amount bouquet
- [x] 2.4 Occasion responses carry the minimum, the starting value and the ceiling

## 3. Everywhere an order is shown

- [x] 3.1 Emails (buyer and owner), the Stripe line item, the confirmation page: "Eget beløb" and the amount
- [ ] 3.2 Slip and morning sheet; check on 80 mm and A4 (built and covered by route tests; the paper check on the real printer is Felix's)
- [x] 3.3 Back-office day list and order page
- [x] 3.4 Monthly sales email: custom-amount bouquets as their own row

## 4. Shop

- [x] 4.1 Occasion page: the fourth choice, the field prefilled with Mellem's price, the minimum in words, inline errors, the add button showing the amount, the Mellem photo (built as a proposal; Felix's frame from 1.1 replaces it)
- [x] 4.2 Cart store: `size` and `amountOere` per line; old carts still read
- [x] 4.3 Cart view and checkout summary; a line below a raised minimum is marked and left out of the total; "Ret" opens it filled in
- [x] 4.4 e2e: choose "Eget beløb", type 425, add, see it in the cart and on the checkout summary; a too-low amount is refused

## 5. Till

- [x] 5.1 The fourth choice on the till with the same bounds; saved orders show "Eget beløb"
- [x] 5.2 e2e or route test: a phone order with a custom amount prints its slip

## 5b. Felix's review, 10 Dec

- [x] 5b.1 Switch "Eget beløb i shoppen" on the Levering page (webshop only), migration 0021, tests
- [x] 5b.2 Remove the repeated minimum under the field; label "Beløb" in the shop

## 6. Close

- [x] 6.1 Process note `docs/process/YYYY-MM-DD-custom-amount.md`, linked from design.md
- [x] 6.2 Annotated screenshots of the occasion page and the till under `docs/design/`
- [ ] 6.3 Usability-test kit: add the budget task from proposal.md (the kit is on `docs/usability-test-kit`, not in this branch; add it once both are merged)
