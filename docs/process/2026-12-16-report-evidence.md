# Report evidence: answering the red-team review

**Date:** 16 Dec 2026 · **Kind:** docs and research plan (OpenSpec change [report-evidence](../../openspec/changes/report-evidence/proposal.md)) · **Branch:** `docs/report-evidence`

## Goal

Felix brought a red-team review of report draft v2 and said: "the whole premise actually goes against itself because i havent done tests to confirm my hypothesis, sure i made the logical choices but where is the realworld evidence to back them up?" He asked for a structured OpenSpec proposal against the criticism, using pstack.

## Inputs

- The red-team review (pasted by Felix, 16 Dec): five structural points, five tactical ones (A to E), and a framing suggestion (two-sided constraints, the kitchen analogy).
- Draft v2 (`docs/report/2026-12-15-draft-v2.md`). Felix has edited it outside git; his edit is not in the repo yet.
- The test kit (`docs/research/2026-12-10-usability-test/`), the agent walkthroughs, the decision log, `checkout-form.tsx`, `docs/decisions.md` D-012, the terms page, the monitoring-alerts design.

## How the review was checked

pstack's `interrogate` skill keeps only findings that a run proves. Its full form spawns adversary agents in worktrees to break code. For a review of a report, I used its rule without the fan-out: each point was checked against the repository with a search or by reading the file, and kept, narrowed or dropped. The table is in the proposal. Three points changed on checking:

- **D2, Danish law:** the shop already handles the withdrawal exemption; the terms cite § 18, stk. 2, nr. 4 and nr. 3. The review is right only about the report.
- **A, the cutouts:** she can upload her own photos without cutouts (DD-45), so the shop does not depend on Felix to work, only to look uniform.
- **B, the repeat email:** stronger than the review said. The field has `autoComplete="email"`, so the browser writes the stored address into both fields and the check catches nothing. This is a product flaw, raised for a fix branch.

The review's price for the printer (2,500 to 4,000 kr.) is not in the repo and was not checked, so it is not used. The design asks for a real price instead.

## Options considered

- **Invent test results** (Felix, 15 Dec). Refused then and still out: fabricated data in an assessed report.
- **Keep 7.1 as an honest limitation and test nothing.** Rejected by the review's main point, and by Felix on 16 Dec.
- **A full 40-minute test with five people.** Rejected: not possible to recruit by 18 Dec.
- **A 20-minute test, each task tied to a story** (chosen). The smallest test that can confirm or refute the criteria the stories rest on.
- **A buyer survey or buyer interviews** for Discover. Rejected for time and consent; counting topics in Nikita's own messages, with her, is chosen.

## Decisions

- A test round with people before hand-in, 3 to 5 people, 20 minutes, live preview (design decisions 1 to 3). Principle: P1 (verify on participants' own phones); `design-process` gains the requirement.
- A two-sided problem statement, proposed wording in design decision 5. *Proposal for Felix.*
- Every story ends in confirmed, refuted or pre-launch risk. Follows from the report's own rule in section 2.2.
- Product flaws B and C go to their own branches, not into this change. *Opinion:* keeps the report change about evidence.
- Writing rule (Felix, 16 Dec): no em dashes, no AI-typical style. Saved as a standing preference.

## Change of plan, later on 16 Dec (Felix)

- **One test, one person.** "i can do 1 test." The script and note sheet are cut to 20 minutes and one person (`docs/research/2026-12-16-usability-test/`). What one person cannot show (how common a problem is) goes into the conclusion as what more time would have bought.
- **Buyer topics out of scope.** Named as client-proxy bias in chapter 9 instead.
- **The kitchen analogy stays** because it is how Felix thought about the problem: "even if it isnt the best, its natural". *Opinion*, recorded as his.
- **The desktop story becomes a lesson.** Felix: saying "it should be responsive" breaks the user flow, so the desktop matters even when the design is mobile first, and he had to accept that he could not skip designing for it.

## The PDF (16 Dec)

Felix needs the report as one paginated PDF at the end. `docs/report/pdf-tools/build.py` inserts the draft Markdown into template D and writes HTML; `pdf.mjs` prints it to A4 with the Chromium that Playwright already installed for the e2e tests.

- **First attempt, and why it was wrong.** I first wrote my own print style "in the spirit of" template D (an Ink band on the cover, a week strip of my own, filled cards) and chose HTML over Figma as *opinion*. Felix stopped it: "we still design in figma". The report's look is template D (Figma page 266:1777), which he had already chosen; the script may only insert the text. Commit `b91c7c87` holds that first version.
- **What the script does now.** `report.css` takes every value from D's four frames (D1 cover, D2 chapter breaker with timeline, D3 decision page, D4 data page). The frames are 595 x 842, so Figma units are points on A4. The script only decides which D pattern each part of the draft goes into: the title page into D1, each Double Diamond chapter into a D2 breaker, other chapters onto a page with D3's page heading, the problem statement into D3's pull quote, each decision-card marker into D3's decision card (fields left to fill from the decision log), each figure marker into D3's figure with caption. D3's running head names the chapter on the left and the phase on the right.
- **Photos.** `docs/report/assets/` holds the two photos already placed in D: the bouquet (`cover.jpg`) and Nikita at the door (`breaker-3.jpg`, chapter 3, the interview). Other breakers and figures print as marked gaps until Felix adds `breaker-<chapter>.jpg` or `figur-<n>.jpg`.
- **Proposals, not in D (Felix decides).** A section heading level (`### 5.1 ...`): Ancizar Regular 20, the pull-quote size, one step under the page heading. A contents page: D3's page heading with hairline rows. The breaker's lead line: D has a sentence there; the script puts the phase and weeks ("Discover, uge 1"). The right-hand running head on running pages: the phase; for chapters outside the diamonds it is empty. Paragraph spacing of 8 pt (D has one paragraph per page, so it does not say).
- **D4 is not used yet.** None of the draft's text is metric tiles, before and after, or a dead end. It is there for when Felix lays out the figures and results.
- **Not committed.** The HTML, the copied fonts and the PDF in `docs/report/pdf/` are ignored by git until the final version.
- **Checked.** Draft v3 gives 20 pages. Every page was rendered to an image and compared with D's frames; the breaker and the decision card match D2 and D3.

## Report patterns in Figma (16 Dec)

Felix: "you didn't create any assets or patterns we can use throughout the pdf in figma, do that." The first PDF took D's values into CSS, but Figma had nothing to design the remaining pages with. New page "09 · Report patterns and assets · 16 Dec": components lifted from D1 to D4 without new values (running head, foot, page heading, body, pull quote, decision card, figure, metric tile, before and after, dead end, week in two states, breaker text, cover text) and "Rapport/…" text styles for every role. Template D itself was not touched.

- **Proposals, marked as such on the page:** the section heading, a contents row and a table (D has none of the three).
- **Figures.** Figure 1 (the two diamonds over the six weeks, with the chapters as bars) is my proposal; Figure 2 places the five desktop versions side by side from the frozen Figma frame (26 Nov) and screenshots; Figure 3 is an empty before-and-after frame waiting for Felix's cutouts. Figures 1 and 2 are exported to `docs/report/assets/`.
- **Limits met.** A text style cannot hold Uppercase in Figwright: applying the style reset it. Label, Kicker and Running head therefore carry D's values without the style link; Felix ticks Uppercase in those three styles. A batch that timed out left two duplicate week labels in Figure 1 and a duplicate caption in Figure 2; all three were found on the rendered PDF or the scan and deleted.

## Draft v4 from a critique of v3 (16 Dec)

Felix pasted a critique of v3 with five points. v4 is a new file; v3 stays.

1. **SUS with one person.** Dropped. A score from one person looks precise and means nothing about anyone else; it invites the over-reading 7.1 warns against. 7.1 is now a qualitative walkthrough of T1 to T3 plus the trust question, and Tabel 1 is the plan after launch. The critique's better-value option was 3 to 5 participants; Felix had already decided on one test, so v4 names three to five as what more time would have bought, and leaves that decision with him.
2. **The 300 orders.** Replaced by a break-even: 2,200 kr. at an assumed 300 to 400 kr. an hour is 5½ to 7½ hours, which at an assumed two minutes per order is 165 to 220 orders. The assumptions are labelled; the 300 figure is gone from the report (design decision 7).
3. **Trust had no story.** New 5.3. Each element was checked in the code before it was claimed: the footer shows address, phone, email and CVR (`site-footer.tsx`); the occasion page shows the delivery fee inside the total before the basket (`order-form.tsx`); payment is a Stripe-hosted Checkout Session (`payments/provider.ts`). "Only her own photos" is worded as a launch rule, because the preview still has stand-ins. The conclusion now opens with three sentences answering both halves.
4. **AI authorship.** 2.3 now says what I owned (decisions, specification, review, verification) and names three rejected AI proposals that the chapters already describe. I did not claim anything the record does not show, for example data modelling.
5. **Repository leakage.** No paths or DD numbers in the counted text. Bilag A maps each story to its DD numbers (two of the mappings carried over from v3's source list were wrong, DD-15 and DD-69, and were corrected against the log); Bilag B is chapter 8 with screenshots.

Length: v3 counted 24,192 characters; after the additions v4 was 26,879, and cutting repetition (7.3, the AI paragraph in 9, the eget-beløb aside, the longer half of 6.2's weaknesses) brought it to 24,244 from chapter 1. The test results still have to go in, so task 4.10 cuts the rest.

## Draft v5 from a red-team review of v4 (16 Dec)

Felix pasted a second review with six weak points. He voided the first (one participant; three users would be better): "very busy december schedule, not an excuse but a reasoning". He also corrected how the report talks about testing: three to five people per round is the norm, but a test needs a purpose, so the report should not ask for more tests for their own sake. It should name the places that suffered from having none. v5 is a new file; v4 stays.

- **Testing (7.1, 10).** 7.1 now says three to five per round (Nielsen, 2000) and lists three places where a test in time would have had a purpose: the desktop layout (five versions in 5.2), "Gentag e-mail" (5.1) and the occasions (chapter 3). Tabel 1 puts those three first. The conclusion ends on the same point.
- **The appendix trap (point 2).** Chapter 8 got Figure 4, an architecture diagram drawn in Figma (page 09, exported to `docs/report/assets/figur-4.png`), and a paragraph on the visual system: logo, Ancizar Serif and Inter, the four colours, Sand on Linen at 3.8:1, and the link colour fixed in the 9 Dec brand audit.
- **Competitors (point 3).** Chapter 3 names Interflora, Bloomit and Kaj Larsen, what was taken from Kaj Larsen and what was avoided from the other two.
- **P-codes (point 4).** Removed from the prose. Chapter 8 introduces P1 to P12 once, with two named examples.
- **The 281 tests (point 5).** Chapter 8 names three things they prove: the price is computed on the server and a browser price is ignored; a day takes no more deliveries than it has room for; a forged Stripe message is rejected.
- **Citations (point 6).** The source list is APA 7 with title, year and URL. Undated pages are "u.å.", and Baymard's three undated articles are a, b and c. The in-text citations do not carry the letters yet.

**A claim that did not hold.** While I was sourcing the citations, 5.1's claim that Baymard advises against repeat-email fields turned out to have no source I could read, and the search results pointed the other way. 5.1 now argues only from what is sourced (copying or autofill defeats the field; Baymard counts about 8 fields as enough for most shops). The finding is recorded under DD-25 in the decision log. The decision itself stands, but its reason is weaker than the log said.

**Length.** The additions brought v5 above v4; trimming chapters 2, 3, 4, 5, 6.2, 7.2, 8, 9 and 10 brought it to 24,638 characters from chapter 1. That is about 600 over before the test results go in, so task 4.10 still has to cut.

**The PDF.** build.py now prints the source list as a back page ("Kilder", without a number in the contents and with no breaker), set in the body styles with an APA hanging indent and without automatic hyphenation, which put false hyphens inside URLs. D has no sources page, so this is a proposal for Felix, like the other patterns D lacks.

## Brand shapes for the report, started and dropped (16 Dec)

Felix had meant something other than the v4 components by "patterns": "brand shapes that would form say a pattern or something similar or flower decals". I began a section on Figma page 09, "Rapport · Brandformer og dekaler (forslag til Felix)", with three proposals: A, a repeat tile of four Phosphor Light flower icons (the tulip is the one the shop already uses for "Foto kommer"); B, the ginkgo leaf as a small mark by the page number; and C, a fine diamond grid from the Double Diamond in Sand. B would have needed a brand-guide change, because the guide keeps the leaf for the favicon and app icon. No AI-drawn imagery was used. Before it was finished, Felix stopped it: "nevermind the shape patterns actually". The section is left on the page as it stood and not used in the PDF; nothing in the report depends on it.

## The test plan, version 2 (17 Dec)

Felix can get three participants instead of one, so the report's limit moves from too few people to testing late instead of along the way. He then judged the v1 tasks "very fluffy": each confirmed one story in the report, and each answer was one he could get himself by running the hypothetical or trying it under other conditions. I agree; I had designed the tasks from the report's stories, which made them confirmation checks. One of them (T1) also named the label it was testing. Version 2 separates the two. What inspection can answer (autofill in three browsers, the button at 1280 x 800, the size line, where test emails go) is a self-check Felix does first, and it enters the report as inspection. The session asks only what other people can show, and only on the screen (Felix): a five-second first impression, a purchase for their own real occasion with no scenario handed over, what they check before pressing "Betal", finding the size, and finding the delivery day. Rejected: the size shown with the hands and "where would you normally buy" (off the screen, Felix); "what happens if the recipient is not home" (I said the site does not say; **corrected the same day:** checkout has "Hvis ingen er hjemme" with three choices, which my text search missed. The buyer meets it in task 2 anyway). SEQ ratings were dropped with the scripted tasks; the notes are what they did and said. Files: `docs/research/2026-12-16-usability-test/cheatsheet-v2-da.md` and `-en.md`, with PDFs.

**17 Dec, the delivery address.** Felix raised that delivery never asks for an address unless the bouquet is for someone else. Checked on the code and on the live preview (iPhone viewport, Bisættelse, 4300, not ticking "til en anden"): "Leveringsadresse" is shown and required for every delivery since 27 Nov (DD-39); the tick only adds the recipient's name and phone. Screenshot in the session; where Felix saw it otherwise is open.

## The two sessions, analysed once (17 Dec)

Felix ran two sessions with family (57 and 20) from cheat sheet v2 on his local build and added the screen recordings. I transcribed them locally (Whisper large-v3-turbo; nothing left the machine), removed the lines Whisper invents over silence, anonymised names and spelled-out email addresses, and read a frame every five seconds of both videos so the transcript could be tied to what was on screen. The result is `docs/research/2026-12-16-usability-test/synthesis.md`: a timeline per person, the setup's effects listed first (family, help from the facilitator, one shared tab, identical stand-in photos, the local build), findings per report story, and problems with actions. The clearest finding is the size: neither could tell it, and one read Lille, Mellem and Stor as prices. The test also found a bug: a custom amount below the minimum leaves the hint "Vælg først ." empty. A correction to my own expectation: I had assumed the sessions would show whether autofill fills "Gentag e-mail"; they could not, because both used the same tab, which restores the form from session storage.

## Draft v6, from Felix's answers and the tests (17 Dec)

Felix answered thirteen open points in one message; v6 (`docs/report/2026-12-17-draft-v6.md`, v1 to v5 kept) applies them.

- **"Sløjfer" became "løkker"** everywhere (Felix: "lykker", meaning løkker).
- **5.2's "why".** Felix: the v5 text said the layout "didn't feel right", which contradicts a report about methods; he wanted the technical reasons. His own reading: the photo takes too much space for what it is, and nothing invites scrolling, because the hero is a support for the action, not a thing on its own. I looked for sources and found two NN/g articles that say exactly that: Flaherty (2016) on the illusion of completeness and the "false floor" made by large images, and Fessenden (2018), 57 % of viewing time above the fold. Baymard has a paid article on the add-to-cart button above the fold; I did not cite what I could not read. The measured causes (1128 x 1410 px photo against about 728 px of laptop height, 930 px in the narrow column with over 500 px empty, about 130 characters a line against DD-28's 70) come from the frames and the code. I also measured the current page in a browser at 1280 x 800: name, prices and sizes are in the first screen and "Læg i kurven" is one scroll down (top at 1015 px), with the photo still beside it. That changed the criterion in the text from "the button without scrolling" to "name, price and sizes in the first screen"; the button was never above the fold, and claiming so would have been wrong.
- **5.1.** The autofill variation (first field yes, repeat no; built on `fix/email-repeat-autofill`), the lesson that "a repeat field" was asked for without saying what it meant, and the test's evidence. DD-25 is amended with the decision and the evidence.
- **Chapter 4.** Both prints come from the one 80 mm printer (the morning sheet was drawn A4 in P2 and rebuilt for the receipt, DD-54); "Print dagens sedler" covers a printer that was off; if it breaks, the slip email and "I dag" remain. The decision card is now filled in (build.py reads "Label: text | ..." from the marker).
- **7.1.** Two people is "alright for now" (Felix); the text says the tests came late rather than that there were too few, and argues for one person over 70 (Felix: "perhaps even one senior"). The setup's weaknesses come first.
- **The size finding** is a description error (Felix): the size text is a field Nikita fills in, and the seed has only "Lille buket" etc.
- **Occasions** stay open until Felix's photos are in.
- **Chapter 9** is a draft built from the record and Felix's own words in chat, marked in the text for him to rewrite: "it should be my process not yours". The example question about the order board is from the record (chapter 4); the claim that he now knows better which questions to ask, and the question sheet, are his.
- **The PDF** now prints the appendices (Felix: "all together"). Bilag A is generated from `docs/design-decisions.md` at build time, so it cannot drift; Bilag B has the principles, laws and four screenshots; C and D are short. Markdown tables print in the Figma "table" pattern (a proposal, "have it ready to be changed"), Tabel 1 is a real table, and the appendices get their own running heads.
- **Chapter images** (Felix: "I will leave that to you, something from Figma that supports the chapter"). Three A4 frames on Figma page 09, marked as proposals: chapter 4 the v2 order list (B2) next to the 80 mm slip (P1), the screen that was dropped and the paper that replaced it; chapter 5 the three phone screens the guest meets (S1, S4, S7, v2); chapter 6 the product-photo template on gradient F. Content sits in the top 57 % because the breaker's shade covers the rest. **Figure 3** could not show Lille and Stor of one bouquet (not photographed yet), so it shows before and after with two different bouquets, and the caption says so.
- **Not done, and why.** Felix still wants the 5,000 kr. ceiling to be editable in the back office. It is a new feature, so it needs `/opsx:explore` first; nothing was started.

**Length.** 24,000 characters from chapter 1, by the same method, now also leaving out table rows (tables, like figures, do not count). The test results added about 2,500 characters; every chapter was cut to make room. Chapter 9 is in the count and will change when Felix rewrites it.

**Checked.** The v6 PDF has 35 pages (24 for the report, 11 for sources and appendices), each looked at on a contact sheet, the decision card, Tabel 1, Bilag A and the appendix pages at full size. No em dashes or spaced en dashes.

## How the result was checked

v5: the PDF has 24 pages (22 plus Figure 4's reflow and the sources page), each looked at on a contact sheet; Figure 4 prints at full width on page 20 and the sources page on page 24 was checked at full size. The character count uses the same method as v4 (from "## 1." to "## Kilder", quotes and markers removed).

`openspec validate report-evidence` passes. The v4 PDF has 22 pages, each rendered and looked at; figures 1 and 2 print at full width, "Valgene." no longer ends a page apart from its list, and one line of 7.2 sits alone on page 19 (pagination changes when the results go in). A search of the change's files for em dashes and spaced en dashes finds none.

## Open questions

- Felix's edited draft: where it is, so v3 starts from it (task 1.1).
- The four decisions in task group 1 are Felix's.
- Whether Nikita agrees to the message count, and the printer's price.
