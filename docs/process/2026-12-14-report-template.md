# Report template (14 Dec 2026)

## Goal

Felix wants the exam report to be a designed document with its own sections, chapter breakers and elements, not a plain text file. He has not made a custom report before, so Claude proposed templates and Felix chose. He prefers not to work in Office. The story must be truthful but may be told warmly ("decorate the story a bit").

## Inputs

- The report draft `docs/report/2026-12-08-draft-v1.md` (Danish, built on problem, muligheder, succes, valg)
- `docs/report-notes.md` (what the report must explain)
- The brand: `ref/brand/tokens.css`, `ref/brand/brand-guide.md` (Paper, Linen, Sand, Ink; Ancizar Serif and Inter)
- The shop's own photos: `frontend/public/photos/hero.jpg`, `frontend/public/photos/nikita.jpg`
- Exam rule from Felix (14 Dec): at most 10 pages of text, no minimum

## Options

Three directions were built in Figma, page "08 · Report templates · 14 Dec (proposal)". Each has four A4 pages: a cover, a chapter breaker, a decision page and a data page.

| | Direction | Distinctive elements |
|---|---|---|
| A | Editorial | Large serif chapter numbers; full-page photo breaker; pull quote; Linen decision card |
| B | Process journal | Photo pinned with tape and a margin note; Linen breaker with a 6-week timeline; index-card decision; margin column for principle, evidence and test; role markers |
| C | Swiss case study | Half-Sand cover and breaker; contents bar; 2×2 decision grid; chips for principle, evidence grade and test |

Shared elements: key-figure tiles, a before/after pair, and a "Blindgyde" box (what did not work and what it taught).

## Decision

**D = A's presentation with B's timeline** (Felix, 14 Dec). The week strip sits on the dark band of A's chapter breaker, with the chapter's week filled in Paper. The page is in Figma as row D.

**First person, not third person** (Felix, 14 Dec). B's role markers said "Felix besluttede", which reads as if someone else wrote the report about him. The report is Felix's own, so it says "jeg". The author's name stays only in the cover byline, as on any report.

**No filled cards** (Felix, 14 Dec: the Linen cards with a Sand border "don't look premium"). In D, the decision card, the before/after pair and the "Blindgyde" box are now open blocks held by thin Ink rules, with no fill, border box or rounded corners. Their labels are small caps in Sand. This is the hairline style of printed editorial layouts: the structure comes from rules and white space, not boxes (*opinion*). A, B and C keep their cards as the record of what was proposed.

Why A's look: the photos carry the story, and P6 ("the photos are the product") holds for the report as it does for the shop. Why B's timeline: the six weeks give the reader a sense of where they are, and the case is a 6-week project. Both are *opinion*.

## Checks

- Every page was exported and looked at (screenshots in the Figma session).
- The key figures are only those the docs prove: Accessibility 100 (`docs/process/2026-12-10-hardening.md`) and 278 backend tests (`docs/process/2026-12-10-custom-amount.md`). Layout shift (CLS) has not been measured, so its tile shows `[–]` instead of a number. The first draft said "0", which was removed.
- A quote attribution and an evidence note that Claude had made up as sample text were replaced with `[Kilde · dato]` and `[Kilde]`.

## Dead ends

- The Figma plugin timed out on batches of more than about five operations. Two timed-out batches still finished later in the background and left duplicate text on A1–A4. The duplicates were found by reading the layer tree and then deleted. Smaller batches were used after that.
- A gradient over the breaker photo did not show in the export, so a solid Ink band at 72 % was used instead.

## Open questions

- Do the cover and chapter breakers count towards the 10 pages of text? If not, the report can have 10 text pages plus 6 breakers.
- Tool for the full report: with 10 pages, Figma is workable (one frame per page, export as PDF). The text should still be written first, in the draft markdown or Google Docs, and then placed in Figma.
- Chapters vs weeks: the breaker shows the week a chapter is about. If the chapters follow the six decisions rather than the weeks, a chapter may span several weeks, and the strip should then highlight a range.
