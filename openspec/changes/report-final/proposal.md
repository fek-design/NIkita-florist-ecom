# Proposal: report-final

## Why

The report is handed in on 20 Dec, and draft v6 is not ready to hand in. It still has four placeholders. It says the cutouts are part of what is handed over, which Felix has now cut (17 Dec: "i think we have to cut out media editing after all for handover"). Its character count comes from a one-off command that counts markdown symbols. Chapter 9 also lacks the point Felix wants most. And nobody has read the whole text for errors since v1.

The current state, checked in the repository on 17 Dec:

| Item | State in v6 | Proof |
|---|---|---|
| Character count | 24,000 by the old command, which counts `**`, `###` and bullet marks; 23,498 once the markdown is stripped; 24,602 if Tabel 1 counted | The count script in the scratchpad, run on `docs/report/2026-12-17-draft-v6.md` |
| Byline | `Felix [EFTERNAVN] · [UDDANNELSE, HOLD]` | v6, line 7 |
| Monitoring result | `[STATUS VED AFLEVERING]` in 6.2 and Tabel 1 | v6, lines 173 and 211; `feature/monitoring-alerts` is not merged into `DevEnv` |
| Chapter 9 | Marked as a draft for Felix to rewrite | v6, line 235. Felix, 17 Dec: "otherwise i think the reflection points fit what i would cover" |
| Note to Felix | At the top, "slettes før aflevering" | v6, line 1 |
| Cutouts after hand-over | "Fritlægningen er en del af MVP'en" (6.1); Felix does them "as a service after hand-over" | v6, line 153; `docs/handover.md` rows on photos and the template; `ref/brand/brand-guide.md`, the Cutouts line; DD-67 |
| Fixes the report calls done | "Eget beløb" is "rettet"; the repeat field changed | `fix/custom-amount-hint` and `fix/email-repeat-autofill` are not merged into `DevEnv` |
| Editable 5,000 kr. ceiling | Not built | Already planned in the `custom-amount` change, tasks 5c.1 to 5c.5 (Felix, 14 Dec). It does not need a new explore |

## What Changes

- **A count script in the repository.** `docs/report/pdf-tools/count.py` counts the text as the project-report spec defines it: from chapter 1 up to Kilder, with markdown syntax, figure captions, decision cards and tables left out, and spaces included. It prints the total, the margin to 24,000, and a count per chapter, and the PDF build prints the same line. The count goes in the process note.
- **No cutout service after hand-over.** Nikita uploads her own photos as they are. The template, the gradient ground and the fixed shooting distance stay in the brand guide as the recommended way to take photos, and the shop works without cutouts, as DD-45 already allows. The changes:
  - 6.1's third bullet;
  - the two photo rows in `docs/handover.md`;
  - the Cutouts line in the brand guide, as a new version 1.3 with 1.2 kept;
  - an amendment to DD-67;
  - the brand-identity spec;
  - the "Contradictions" scenario in report-evidence's project-report delta.
- **The placeholders are filled.**
  - The byline becomes "Felix Koesgaard · Multimediedesigner, MULKØ2025 · December 2026". "Multimedie designer" is written as one word, as Danish spells it.
  - `[STATUS VED AFLEVERING]` gets the result of the hand-over test if Felix runs it before hand-in. Otherwise it says plainly that the test has not been run.
  - The note to Felix and chapter 9's draft marker go.
- **Chapter 9 gets Felix's point**, written in the first person from his words. Spec-driven work sets ground rules, but many changes were made on the spot. Some rules were applied and some were not, and I had to go back and check that the work was done properly. That comes with a process that keeps changing while you work on the next big thing. So I need periodic quality checks, and my takeaway is to build a library of my own: my taste, my cheat sheets and my questions.
- **Draft v7** is a new file, `docs/report/2026-12-17-draft-v7.md`, and v6 is kept. The report is cut where needed so the counted text stays at or under 24,000.
- **A full proofread of v7, done last**, after every change above:
  - spelling and grammar;
  - consistency, for example "per" and "pr.";
  - every number, date and quote checked against its source;
  - every citation listed in Kilder, and every source in Kilder cited;
  - figure, table and appendix references;
  - no dashes, AI phrasing, repository paths or DD numbers in the counted text;
  - the test participants stay anonymous.

  Each fix is logged in the process note, and the PDF is rebuilt and checked page by page.

## Capabilities

### New Capabilities

- `project-report`: introduced by the unarchived `report-evidence` change. This change adds one requirement: the character count can be repeated with a committed script, and markdown syntax is not counted. ADDED only, so either change can be archived first.

### Modified Capabilities

- `brand-identity`: the "One photo ground and a product-photo template" requirement now states that product photos made with the template use the ground, and that the owner's photos uploaded without a cutout are accepted. The cutouts are no longer described as Felix's service.

## Impact

- `docs/report/`: draft v7 is added, and `pdf-tools/count.py` and a line in `build.py`. The PDF under `docs/report/pdf/` is gitignored, as before.
- Docs: `docs/handover.md`, `ref/brand/brand-guide.md` (version 1.3) and `docs/design-decisions.md` (DD-67), plus the process note `docs/process/2026-12-16-report-evidence.md`, or a new note for this change.
- `openspec/changes/report-evidence/specs/project-report/spec.md`: the cutout scenario is reworded. That change is not archived, so its delta can still change.
- No app code changes. The shop already accepts photos without cutouts (DD-45).
- Outside this change, Felix still has to merge three branches before the report's claims hold: `fix/custom-amount-hint`, `fix/email-repeat-autofill` and `feature/monitoring-alerts`. The tasks list them as checks for Felix, not as work in this change.
