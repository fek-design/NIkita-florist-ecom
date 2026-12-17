# Proposal: report-final

## Why

The report is handed in on 18 Dec (moved from 20 Dec, Felix, 18 Dec), and draft v6 is not ready to hand in. It still has four placeholders. Felix will not have time to cut out Nikita's photos before the exam deadline, so that work moves to after the hand-in (17 Dec). The cutout service itself stays. Its character count comes from a one-off command that counts markdown symbols. Chapter 9 also lacks the point Felix wants most. And nobody has read the whole text for errors since v1.

The current state, checked in the repository on 17 Dec:

| Item | State in v6 | Proof |
|---|---|---|
| Character count | 24,000 by the old command, which counts `**`, `###` and bullet marks; 23,385 once the markdown is stripped; 24,602 if Tabel 1 counted | The count script in the scratchpad, run on `docs/report/2026-12-17-draft-v6.md` |
| Byline | `Felix [EFTERNAVN] · [UDDANNELSE, HOLD]` | v6, line 7 |
| Monitoring result | `[STATUS VED AFLEVERING]` in 6.2 and Tabel 1 | v6, lines 173 and 211; `feature/monitoring-alerts` is not merged into `DevEnv` |
| Chapter 9 | Marked as a draft for Felix to rewrite | v6, line 235. Felix, 17 Dec: "otherwise i think the reflection points fit what i would cover" |
| Note to Felix | At the top, "slettes før aflevering" | v6, line 1 |
| Cutouts of Nikita's photos | "Fritlægningen er en del af MVP'en" (6.1) reads as if they are done; none are in the shop | v6, line 153; `docs/handover.md`, photo row status "none in the shop yet" |
| Fixes the report calls done | "Eget beløb" is "rettet"; the repeat field changed | `fix/custom-amount-hint` and `fix/email-repeat-autofill` are not merged into `DevEnv` |
| Editable 5,000 kr. ceiling | Not built | Already planned in the `custom-amount` change, tasks 5c.1 to 5c.5 (Felix, 14 Dec). It does not need a new explore |

## What Changes

- **A count script in the repository.** `docs/report/pdf-tools/count.py` counts the text as the project-report spec defines it: from chapter 1 up to Kilder, with markdown syntax, figure captions, decision cards and tables left out, and spaces included. It prints the total, the margin to 24,000, and a count per chapter, and the PDF build prints the same line. The count goes in the process note.
- **Cutouts after hand-in.** Felix has no time to cut out Nikita's photos before the exam, so it happens after the hand-in and before launch. The method, the template and the service stay as decided (DD-67, the brand guide). 6.1's third bullet and Figur 3's caption say so, and nothing in v7 may suggest her photos are already processed in the shop. The photo row in `docs/handover.md` gets the timing.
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

  Each fix is logged in the process note, and the PDF is rebuilt and checked page by page. Then Felix proofreads it himself; any change he makes gets its passage checked and the count run again.

## Capabilities

### New Capabilities

- `project-report`: introduced by the unarchived `report-evidence` change. This change adds one requirement: the character count can be repeated with a committed script, and markdown syntax is not counted. ADDED only, so either change can be archived first.

### Modified Capabilities

None. The cutout service and the photo-ground rules are unchanged; only their timing moves.

## Impact

- `docs/report/`: draft v7 is added, and `pdf-tools/count.py` and a line in `build.py`. The PDF under `docs/report/pdf/` is gitignored, as before.
- Docs: one line in `docs/handover.md` (the photo row), and the process note `docs/process/2026-12-16-report-evidence.md`, or a new note for this change.
- No app code changes, and no change to the brand guide, the decision log or any spec outside `project-report`.
- Outside this change, Felix still has to merge three branches before the report's claims hold: `fix/custom-amount-hint`, `fix/email-repeat-autofill` and `feature/monitoring-alerts`. The tasks list them as checks for Felix, not as work in this change.
