# Legal pages and a help page

Change: [openspec/changes/legal-and-help-pages](../../openspec/changes/archive/2026-12-06-legal-and-help-pages/proposal.md)

## Goal

Give the two linked but missing documents (terms of sale, privacy policy) real content that meets Danish law, and answer customers' questions in their own words.

## Inputs

- The footer and checkout links (404 since the site went public on 4 Dec); P12 (legal clarity is part of the UX); the roadmap's GDPR and e-commerce list; no Figma frames for these pages (checked 5 Dec).
- What the code stores (the data map below); CVR 34815356, checked by Felix in the public register on 5 Dec.

## The explore, 5 Dec

- **Layout of the documents.** Options put to Felix: (1) one open page with a summary box and a contents list; (2) folded sections; (3) a short summary with the full text behind a link or PDF; (4) template text. My recommendation was 1. Felix agreed, but corrected one of my arguments: "the everyday person cannot be counted on knowing ctrl f … many still think windows or browser hotkeys are magic". On a phone there is no Ctrl+F at all, so the argument was weak.
- **Felix's own idea: a helpdesk-style page** with the most needed information and a search box, each topic still kept whole on its page. I agreed and added two adjustments: the help page cannot replace the terms (the contract must exist as one text the customer can keep), and on a site with about 15 questions a classic search gives empty results, so the field filters the list as she types, with synonyms and "Ring til Nikita" when nothing matches. Felix: yes to the split, the filter and a "Hjælp" link in the footer; questions filled after Monday from Nikita's real messages.
- **The argument for designing pages few people read** (Felix asked for it): the few who open them do so at a decisive moment, before paying or when something went wrong, and the law requires the facts before purchase.
- Smaller choices accepted: cookies as a section of the privacy policy; "Gælder fra" with versions kept in git; the summary-box sentences reused in the confirmation email (durable medium).

## Data map (from the code, 5 Dec)

| Data | Where | Why | Kept |
|---|---|---|---|
| Buyer name, email, phone | `orders` (Neon, Frankfurt) | the order, receipt, contact | 5 years (bookkeeping), nothing deleted earlier today |
| Recipient name, address, phone, nobody-home choice | `orders` | delivery | as above |
| Card text, wish | `order_lines` | making the bouquet | as above |
| Payment reference (no card numbers) | `orders`; the card data at Stripe | payment, refunds | as above |
| Emails sent | `email_outbox` | resending, proof | as above |
| Cart | the visitor's browser (localStorage) | keep the cart | until the visitor clears it |
| Owner session and device cookie | browser and `sessions`, `known_devices` | sign-in (strictly necessary) | 30 days |
| Map | Google, only after a click | showing the way | Google's own terms |

Providers: Vercel (hosting, USA), Neon (database, Frankfurt, US company), Stripe (payment), GitHub (scheduled jobs; no personal data today), the mailbox provider (D-011). No analytics, no tracking cookies, fonts served by the shop.

## Decisions

See [design.md](../../openspec/changes/archive/2026-12-06-legal-and-help-pages/design.md). The documents: P12, Felix's option 1. The help page and filter: Felix's idea (*opinion*, backed by NN/g on site search for small sites). Disclosure and "Mest spurgt": proposals for Felix.

## How it will be checked

Tests for the email block, the filter and the sitemap; the pages at 390 px with keyboard; the fee changed locally to see the terms follow; Nikita's review of the texts on Monday.

## Open questions

- Nikita: what she offers when a bouquet is wrong; nobody home without a choice; her own cancellations; approval of the texts.

## Build log (5 Dec)

- **CVR by migration 0017**, filling the field only when empty; production gets it on the next deploy. Locally the footer now shows "CVR-nr. 34815356" instead of "(følger)".
- **The key terms live in one JSON file in the backend**; the email reads it, and a frontend test fails if the page's copy differs. Checked in Mailpit: "Godt at vide", the link and the CVR in the shop line.
- **Two findings while writing the terms:**
  - *The EU's online dispute platform closed on 20 July 2025* (Regulation (EU) 2024/3228), so the spec's "the EU's online dispute page" was wrong; the terms name only Forbrugerklagenævnet. Spec corrected. Sources: [CMS](https://cms.law/en/int/legal-updates/the-odr-platform-is-closing-what-businesses-need-to-know), [EUR-Lex](https://eur-lex.europa.eu/eli/reg/2024/3228/oj/eng).
  - *When the money is taken.* The shop charges at checkout (Stripe Checkout). Forbrugerombudsmanden's view is that a webshop should not take the money before the goods are sent unless prepayment is expressly agreed ([Tænk](https://taenk.dk/raadgivning/rettigheder/maa-en-webshop-haeve-pengene-foer-varen-er-afsendt), [Dansk Erhverv, Dec 2024](https://www.danskerhverv.dk/presse-og-nyheder/nyheder/2024/december/hvornar-ma-du-trakke-pengene-for-forbrugernes-kob/)). The terms therefore say plainly that it is prepayment and why (the flowers are bought in and bound for that order and date). **Raised with Felix, not changed:** whether the checkout should say the same next to the pay button, or whether payment should only be reserved and taken at delivery (a bigger change to the payment flow).
- **Retention:** the policy promises deletion after 5 years; nothing deletes yet. A deletion job is needed before the first orders turn five (2031), noted for hardening.
- **The map is a link, not an embed** (checked in the footer and front page), so the policy says Google only gets data when the visitor clicks it.
- *Checked* at 390 px: both documents, the jump to "Reklamation" lands below the navbar (e2e), the fee changed to 95 kr. locally showed on the terms page and was set back; the help page filters "penge tilbage" to three questions, "gavekort" to the no-match box; without JavaScript all 14 questions show and the field is hidden. Fixed on the way: "80 kr.." (the amount already ends in a full stop), no chevrons on the questions (a flex summary hides the marker), the browser's blue clear button, and the no-match box repeating the contact lines just below it.
- *Tests:* lint, typecheck, 42 frontend and 244 backend unit tests, format, build; the four new e2e tests pass. Three storefront e2e tests fail today, unrelated to this change: on a Saturday the next delivery day is Monday, so the first day button is "Anden dato" and the test helper never picks a date. A separate fix.
- **A slip of mine:** I told Felix his review branch (`docs/felix-review-4-dec`) was merged; it had never been pushed. The roadmap's 7 Dec row is therefore left alone here to avoid a conflict; Monday's questions for Nikita are below.

## Questions for Nikita on Monday (7 Dec)

- What she offers when a bouquet is wrong (draft: a new one or the money back).
- Her own cancellations (draft: full refund).
- Approval of the terms and the privacy policy; "Gælder fra" is set then.
- What customers ask her most on Facebook and Instagram, for the help page.
- (Nobody home is already a required choice at checkout, so no question.)

