# Legal pages and a help page

Change: [openspec/changes/legal-and-help-pages](../../openspec/changes/legal-and-help-pages/proposal.md)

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

See [design.md](../../openspec/changes/legal-and-help-pages/design.md). The documents: P12, Felix's option 1. The help page and filter: Felix's idea (*opinion*, backed by NN/g on site search for small sites). Disclosure and "Mest spurgt": proposals for Felix.

## How it will be checked

Tests for the email block, the filter and the sitemap; the pages at 390 px with keyboard; the fee changed locally to see the terms follow; Nikita's review of the texts on Monday.

## Open questions

- Nikita: what she offers when a bouquet is wrong; nobody home without a choice; her own cancellations; approval of the texts.
