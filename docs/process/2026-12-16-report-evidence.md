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

Felix needs the report as one paginated PDF at the end. `docs/report/pdf-tools/build.py` turns the draft Markdown into HTML in template D (Figma 266:1777: Paper ground, Ancizar Serif headings, Inter body, Ink hairlines, Sand labels), and `pdf.mjs` prints it to A4 with the Chromium that Playwright already installed for the e2e tests.

- **Options.** Pandoc with LaTeX (not installed, and a second layout system to style); exporting from Figma page by page (every text change means relaying the pages by hand); Word (the brand fonts and the breaker pages would be rebuilt by hand). HTML and print CSS were chosen because the draft stays the single source, a rebuild takes seconds, and the brand tokens and self-hosted fonts are reused as they are. *Opinion.*
- **What it does.** Cover with an Ink band, contents, a breaker page per Double Diamond phase with the week strip, decision cards and the problem statement as hairline cards, a labelled slot where each figure goes, page numbers. The note to Felix and the sources section are left out of the build; placeholders such as `[TESTRESULTAT T1]` print in Sand so they cannot be missed.
- **Not committed yet.** The HTML, the copied fonts and the PDF in `docs/report/pdf/` are ignored by git until the final version, so a draft with placeholders is not mistaken for the hand-in, and each rebuild does not add another binary.
- **Checked.** Draft v3 gives 18 pages. Every page was rendered to an image and looked at: no text runs into a breaker, cards are not split across pages, page numbers start on the contents page.

## How the result was checked

`openspec validate report-evidence` passes. A search of the change's files for em dashes and spaced en dashes finds none.

## Open questions

- Felix's edited draft: where it is, so v3 starts from it (task 1.1).
- The four decisions in task group 1 are Felix's.
- Whether Nikita agrees to the message count, and the printer's price.
