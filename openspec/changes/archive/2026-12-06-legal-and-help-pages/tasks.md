# Tasks

## 1. Facts and email (backend)

- [x] 1.1 Migration 0017 sets CVR 34815356 when empty; verify with `npm run db:migrate -w backend` locally and a query showing the CVR, and that a second run changes nothing
- [x] 1.2 Key-terms sentences in one backend module; the confirmation email gets the "Godt at vide" block, the link to `/handelsbetingelser` and the CVR, in HTML and text; route/unit test asserts all three; email checked in Mailpit

## 2. The two documents

- [x] 2.1 `LegalPage` layout (heading, Gælder fra, summary box, Indhold with jump links, sections) in the brand's type roles; verify at 390 px in the dev server, keyboard focus visible, a jump lands below the navbar
- [x] 2.2 `/handelsbetingelser` with every section the spec lists, facts from `getShop()` and `getDeliveryRules()`, "(følger)" when missing; verify by changing the fee locally and seeing it on the page
- [x] 2.3 `/privatlivspolitik` with every section the spec lists, including cookies and local storage; verify against the data map in the process note (every stored field is named)
- [x] 2.4 Each page has its own Danish title and description; both in the sitemap; unit or e2e check of `/sitemap.xml`

## 3. Help page

- [x] 3.1 Question data (question, answer, topic, link, extra words) with the questions the documents answer; answers with fees and times read the settings
- [x] 3.2 `/hjaelp`: "Mest spurgt" open, topic groups as disclosures, contact at the end; works without JavaScript (all questions shown)
- [x] 3.3 Live filter with synonyms, count announced, "Ring til Nikita" when nothing matches; unit tests for the matching (including "penge tilbage") and an e2e test typing in the field
- [x] 3.4 "Hjælp" link in the footer next to the two legal links; e2e: footer link opens the page

## 4. Checks and docs

- [x] 4.1 `npm run lint`, `npm run typecheck`, `npm test`, `npm run format:check`, `npm run build` and the e2e tests pass; accessibility spot check (labels, headings in order, contrast of the box)
- [x] 4.2 Screenshots at 390 px of the three pages (and the filter with no match) in `docs/design/implemented/`
- [x] 4.3 Decision-log entries (DD-57, DD-58: the documents, option 1; the help page and filter; disclosure and "Mest spurgt" as proposals; the footer link), process note with sources, the data map and Monday's questions
- [x] 4.4 Monday's questions in the roadmap's 7 Dec row, once `docs/felix-review-4-dec` (which edits the same row) is merged into `DevEnv`

## Workflow follow-up

- Felix pushes `feature/legal-and-help-pages` and merges into `DevEnv` once CI is green.
- Monday: Nikita's answers and approval; the FAQ questions from her messages; then set "Gælder fra".
- Archive the change after the merge.
