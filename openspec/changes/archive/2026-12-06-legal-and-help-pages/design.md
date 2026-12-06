# Design: legal-and-help-pages

Process note: [2026-12-05-legal-and-help-pages.md](../../../../docs/process/2026-12-05-legal-and-help-pages.md)

## Context

The footer (`site-footer.tsx`) and the checkout hint (`checkout-form.tsx`) link both documents; neither route exists. No Figma frames exist for these pages (checked 5 Dec: the Nikita file holds only the two footer links and the checkout line). The shop's facts already have one source each: `getShop()` (name, address, phone, email, CVR) and `getDeliveryRules()` (fee, cut-offs, delivery days, card price, opening hours); the occasion page reads them the same way. The sticky navbar is 72 px and headings with an id already get `scroll-margin-top: 80px` (`globals.css`). The confirmation email is built in `confirmationEmail` and has the shop details; the backend knows the shop's address as `FRONTEND_URL`. The site stores: the cart in localStorage, the owner's `nn_admin` session cookie and device cookie, nothing for tracking; Google Maps loads only after a click (two-click embed). Production's shop details have no CVR yet, and the owner cannot sign in on production until email is set up (D-011, postponed).

## Goals / Non-Goals

**Goals:** the two documents carry every required fact now and never disagree with the settings; the help page answers in the visitor's words; the email keeps the key terms; no new visual pattern.

**Non-Goals:** editing the legal texts in the back office (they change rarely and must be approved; they live in code and git keeps every version); a site-wide search; a cookie banner (nothing needs consent); the FAQ's final questions (after Monday, from Nikita's messages); legal advice (drafts from official guidance, approved by the owner).

## Decisions

1. **The documents are code, not data.** Each page is a server component with its sections written in TSX, reading the variable facts from `getShop()` and `getDeliveryRules()`. *Why:* the text is approved as a whole, versions are kept in git with the "Gælder fra" date, and the facts that change (fee, phone) still come from her settings. *Rejected:* a text field in the back office (a contract she could change by accident, and a new screen to design and build).
2. **One layout for both documents** (`LegalPage`): page heading (32 px Ancizar, page role), "Gælder fra" (meta), the summary box on Linen (the "På forsiden nu" panel's pattern, DD-52), "Indhold" with jump links, then sections (section role, 24 px) and body text (16 px). Section ids use the global `scroll-margin-top`, so a jump lands below the navbar. *Why:* Felix's option 1; type by role (DD-50); nothing invented. *Rejected:* accordions (hide what the hesitating buyer looks for); a PDF (poor on phones, a second version to keep in step).
3. **The help page is server-rendered with every question, and a small client component filters it.** Each question has its answer, a topic, an optional link (`/handelsbetingelser#fortrydelsesret`) and a list of extra words (synonyms: "penge tilbage", "refusion", "fortryde", "returnere"…). The filter lower-cases and trims the input, keeps æ, ø, å, and shows a question when every typed word occurs in its question, answer or extra words. A visually present label ("Søg i spørgsmålene"), and a live region that says how many questions match. Without JavaScript every question is shown and the field is hidden. *Why:* Felix's point that Ctrl+F is not common knowledge and phones have none; a filter cannot return an empty results page on a small site (NN/g: site search pays off on large sites). *Rejected:* a search engine or results page; fuzzy matching libraries (a dependency for 15 questions).
4. **Questions are native disclosure elements (`<details>`) grouped by topic, with "Mest spurgt" (four questions) open at the top.** *Proposal for Felix:* FAQ lists are the case Nielsen Norman Group names where disclosure works (people need one answer, not all); the four most asked stay open, as Felix sketched ("the most recurring needed information"). Keyboard and screen readers handle `<details>` natively.
5. **The confirmation email gets a "Godt at vide" block** with the summary-box sentences on withdrawal and complaints, a link to `${FRONTEND_URL}/handelsbetingelser`, and the CVR in the shop line, in both the HTML and the text part. The sentences live in one module in the backend and the same wording is used in the pages' summary box, so they cannot drift apart silently (a test compares them).
6. **CVR by migration 0017**: `UPDATE shop_details SET cvr = '34815356' WHERE id = 1 AND cvr IS NULL`. *Why:* public data checked by Felix (5 Dec); production gets it on the next deploy without a sign-in; an owner's later change is never overwritten.
7. **Facts awaiting Nikita are written as the legal default** and listed for Monday: what she offers when a bouquet is wrong (draft: a new bouquet or the money back), what happens when nobody is home and no choice was made (draft: we call the buyer), how she handles her own cancellations (draft: full refund). The draft never limits a legal right (the 2-year complaint right under købeloven stays; customers are only asked to report a fresh-flower problem as soon as possible, ideally the same day).
8. **Retention stated as it is:** order data 5 years after the end of the financial year (bogføringsloven); nothing is deleted earlier today. If hardening adds deletion or backups (D-012), the policy is updated in the same change.

## Risks / Trade-offs

- [Draft legal text is wrong in a detail] → written from Forbrugerombudsmanden's webshop guidance, forbrugeraftaleloven and Datatilsynet's guidance, with sources in the process note; Nikita approves; "Gælder fra" is set when she has.
- [The FAQ questions are ours until Monday] → the page starts with the questions the documents answer; real ones replace them after Nikita's list.
- [Synonyms miss a wording] → "Ring til Nikita" when nothing matches; words people type and do not find can be added after the usability test.
- [The mailbox provider is not named] → the policy names "vores e-mailudbyder" until D-011's hand-over mailbox is chosen, then the provider.

## Migration Plan

One deploy: migration 0017 runs on the backend build; the pages and the footer link appear with the frontend. Rollback: revert; the migration only fills an empty field.

## Open Questions

- Nikita's answers (Monday): the complaint offer, nobody home, her own cancellations, and her approval of the texts; the "Gælder fra" date follows her approval.
