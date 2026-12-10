# Figma file ordered as the presentation, 10 Dec 2026

**Related:** [design versions](../design/versions/README.md) · [roadmap](../../ref/Roadmap.md)

## Goal

Felix presents the project from the Figma file itself, going through the pages from top to bottom. The pages had grown in the order work happened to land, not in the order of the story. Goal: the page order and each page's layout follow the project's chronological red thread, and every section that does not explain itself carries a sticky note.

## Inputs

- The five existing pages: research, sketches and mockups mixed on "Page 1"; the brand guide; the hi-fi working page with sections V0.1, V0.2, V0.3, V0.4 and V0.6 placed in a 2 × 3 jumble; the frozen v2 page.
- Felix's own sticky notes on the competitor boards (#F7F5B5, bold Inter): the style to match.
- Dates from git history, the process notes and the decision log.

## Options considered

- **A slide deck on a new page** (built first, by mistake). Rejected by Felix: he wanted the existing pages organised, not a deck. Deleted the same hour; nothing of his was on it.
- **Reorganise the existing pages** (chosen, Felix). Nothing redesigned, nothing deleted.

## What changed

| Page | Change |
|---|---|
| 01 · Research | "Page 1" renamed; sketches and mockups moved out; three footer variants moved out of the Bloomit board, where they did not belong |
| 02 · Sketches and first mockup | New page: Sketches, Mockups, and a section with the footer variants |
| 03 · Brand guide | The hidden early logo work (section "Visual Identity" and frame "Logo 1") shown and placed above the guide, as the start of the brand story. The hidden section "OM" stays hidden: it renders empty |
| 04 · Hi-fi | Sections in one row by date: V0.1 → V0.2 → V0.3 (rejected) → V0.4 → V0.5 → V0.6. New section V0.5 for the 6 Dec desktop frames, which sat in V0.4; the 10 Dec hero split (DD-69) moved into V0.6 |
| 05 · Frozen v2 | Renamed only, contents untouched |

Sticky notes 1–14, in English (Felix works in English), number the story across pages. Each says what the section is, why, the principle or decision behind it (P1–P12, DD-numbers), and what was rejected.

## Later the same day

- Felix: remove the empty "Backoffice" slot in Mockups on page 02. Removed; the Mockups section shrank and the footer section moved left.

## After Felix's review (10 Dec, afternoon)

Felix asked me to walk him through the structure and name its flaws; he agreed with all seven and with adding a page for the built shop ("smart to have even just as a failsafe in case I can't show the page"). Changed:

| Flaw | Change |
|---|---|
| Page 04 was one row about 31,000 px wide | Split: page 04 keeps V0.1 and V0.2 (23 Nov, frozen as v1 and v2); the new page 06 holds V0.3 to V0.6 (26 Nov – 10 Dec, working towards v3), moved to start at x 0 |
| Frozen v2 (23 Nov) came after V0.6 | Solved by the split: 04 (V0.1–V0.2) → 05 frozen v2 → 06 (V0.3–V0.6). The notes are renumbered to follow the pages: frozen v2 is now 10, V0.3 to V0.6 are 11 to 14 |
| Page 03 said v1.1 | Renamed "v1.2, 10 Dec". Note 7 rewritten: it described "lower boards" from 9 Dec that are not on the page. That was my mistake; the page holds only the identity board and the logo, and the guide itself lives in `ref/brand/` |
| No page for the built shop | New page 07 "Built and tested": screenshots of the running app on 10 Dec (phone: front page, occasion, cart, checkout, help; desktop: front page, occasion), the back office, slip and email (existing screenshots from 25 Nov – 2 Dec), and the three walkthrough fixes. Notes 15 (built), 16 (agent tests = quantity tests) and 17 (human test = UX test, next) |
| V0.1 and V0.2 mix the shop and back office in one section | Left as it happened; note 11 now says that from V0.3 each section holds one topic |
| V0.4 had empty space | The section is trimmed to its frames. The empty lower right remains: the help pages are shorter than the legal pages beside the front page, and rearranging Felix's frames is his call |
| The notes are in my words | For Felix to read and rewrite where they do not sound like him |

## How it was checked

Screenshots of each moved section and of the notes. The first batch of notes collapsed to a few pixels wide (an auto-layout frame without a fixed width) and was fixed.

## Open questions

- Two hidden logo frames inside the "LOGO DONTS" board (Logo 5, Logo 6) stay hidden: shown, they would cover the board.
