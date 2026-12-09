# Proposal: legal-and-help-pages

## Why

The footer and the checkout already link `/handelsbetingelser` and `/privatlivspolitik`, and since 4 Dec the site is public, but both answer 404. Danish law requires the seller's identity and CVR, prices including VAT, delivery terms, the withdrawal right and its exemption for fresh flowers, and the complaint path before a purchase (forbrugeraftaleloven; P12), and a privacy notice in plain language (GDPR art. 12–13). Customers also come with questions ("hvornår kommer buketten?", "kan jeg få pengene tilbage?") that no page answers.

## What Changes

- **`/handelsbetingelser`** and **`/privatlivspolitik`** as whole documents (Felix, 5 Dec, option 1): page heading, "Gælder fra" date, a Linen summary box "Det vigtigste", a contents list with jump links, then the sections. They carry every contract-required fact now; facts that come from the shop's settings (fee, cut-off, delivery days, card price, contact details, CVR) are read from them, so the pages never disagree with the shop.
- **Cookies** are a section of the privacy policy, not a page of their own: the shop sets no cookies a visitor must accept.
- **`/hjaelp`** (Felix's idea, 5 Dec): the most asked questions with short answers, a **live filter field** (Felix: everyday users cannot be counted on to know Ctrl+F, and phones have none) that narrows the questions as she types and understands common Danish wordings, topic groups that link into the exact section of the two documents, and "Ring til Nikita" when nothing matches. The structure is built now; the questions are filled after Monday (7 Dec) from what customers really ask Nikita on Facebook and Instagram. Until then it holds the questions the documents already answer.
- **Footer**: a "Hjælp" link next to Handelsbetingelser and Privatlivspolitik (Felix, 5 Dec).
- **Confirmation email**: the key terms (the summary-box sentences) and a link to the full terms, so the customer keeps them on a durable medium; the CVR in the shop line.
- **CVR 34815356** (public register, checked by Felix on 5 Dec) stored in the shop details through a migration, so production shows it without a sign-in.
- The three pages in the sitemap.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `storefront`: new requirements for the terms page, the privacy page and the help page with its filter; the findable-pages requirement lists them in the sitemap.
- `orders`: the confirmation email carries the key terms, a link to the full terms and the CVR.

## Impact

- Frontend: three new pages under `frontend/src/app/(shop)/`, a small client component for the filter, the footer, the sitemap.
- Backend: `confirmationEmail` in `backend/src/email/order-emails.ts` (needs the shop's address for the link: `FRONTEND_URL`, already an environment variable); migration 0017 for the CVR.
- Docs: decision-log entries (pages, help page, footer link), a process note, the stand-in/content list for the FAQ questions, Monday's questions for Nikita (complaint offer, nobody home, her own cancellations).
- Legal: the texts are drafts written from official guidance, not legal advice; Nikita, as seller and data controller, approves them (roadmap: "Have the legal texts checked by the owner").
