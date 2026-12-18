# Tasks

[C] is Claude's task and [F] is Felix's. Work happens on `docs/report-final`.

## 1. The count script

- [x] 1.1 [C] Write `docs/report/pdf-tools/count.py` (design decision 1). It prints the total, the margin to 24,000 and a count per chapter. Verify: run it on v6. The total is 23,385, and it is the same on a second run. Adding `**` around a sentence changes nothing.
- [x] 1.2 [C] Make `build.py` print the count line after building. Verify: a build of v6 prints the same total as 1.1.

## 2. Cutouts after hand-in

- [x] 2.1 [C] `docs/handover.md`: in the photo row's status, add that the cutouts of Nikita's photos are done after the hand-in, before launch. Nothing else in the row changes. Verify: the diff touches only that cell.

## 3. Draft v7

- [x] 3.1 [C] Copy v6 to `docs/report/2026-12-17-draft-v7.md`; v6 is unchanged. Verify: `git diff --stat` shows v6 untouched.
- [x] 3.2 [C] Byline: "Felix Koesgaard · Multimediedesigner, MULKØ2025 · December 2026". Remove the note to Felix at the top. Verify: lines 1 to 7 hold no brackets.
- [x] 3.3 [C] 6.1: rewrite the third bullet so the cutouts of her photos follow after the hand-in, and make Figur 3's caption say it shows a draft (design decision 2). Verify: a search of v7 for "foto", "billede", "fritl" and "Figur 3" finds no sentence saying her photos are already processed or in the shop.
- [x] 3.4 [C] Chapter 9: remove the draft marker and add Felix's paragraph on periodic quality checks and a library of his own taste and cheat sheets (design decision 4). Verify: the paragraph uses only claims from his 17 Dec message.
- [x] 3.5 [F] By 19 Dec, either merge `feature/monitoring-alerts` and run the hand-over test, giving the result to Claude, or say it will not be run. (18 Dec: moot. The monitoring is not built; only its plan exists on the branch, so the test cannot run. The text says so.)
- [x] 3.6 [C] Fill both `[STATUS VED AFLEVERING]` placeholders with the observed result or "Ikke prøvet før aflevering" (design decision 3). Verify: a search for `[STATUS` finds nothing.
- [ ] 3.7 [F] Merge `fix/custom-amount-hint` and `fix/email-repeat-autofill` through pull requests.
- [x] 3.8 [C] Check that both are merged with `git merge-base --is-ancestor`. For any that is not, change the "rettet" sentences in 7.1 and Bilag D as the design's risk says. Verify: every "rettet" in v7 matches a merged branch, or says it is not merged. (18 Dec: neither is merged; the text says the fix is ready and comes before launch.)
- [x] 3.9 [C] Run `count.py`. If the total is over 24,000, cut as design decision 5 says. Verify: the total is at most 24,000.

## 4. Proofread, Claude's first (last, after every task in 2 and 3)

- [x] 4.1 [C] Proofread v7 in the order of design decision 6, and log each correction as before, after and why in the process note. Verify: the log exists, and the forbidden-strings search finds nothing in the counted text.
- [x] 4.2 [C] Check citations in both directions: every author and year in the text is in Kilder, and every entry in Kilder is cited. Verify: the script's two lists match.
- [x] 4.3 [C] Run the count again after the proofread and write the number, date and file name in the process note. Verify: the total is at most 24,000.
- [x] 4.4 [C] Build the v7 PDF, check every page on a contact sheet, and look at changed pages at full size. Verify: no overflow, the byline is right on the cover, and Tabel 1 shows no placeholder.
- [x] 4.5 [C] Write the process-note section for this change: the goal, the cutout decision, the count method and the proofread log. Link it from design.md. Commit. Verify: `git status` is clean, and Felix is told the branch is ready to push.
- [x] 4.6 [F] Proofread v7 yourself after Claude's pass: read it in full, accept or reject the logged corrections, change any wording in chapter 9 that is not yours, and approve it.
- [x] 4.7 [C] For every passage Felix changed in 4.6, proofread it again, run the count and rebuild and check the PDF. Verify: the count is at most 24,000, and the process note logs Felix's changes. Done 18 Dec: Felix changed nothing; Claude's final pass made 6 corrections (rows 38 to 43), count 23.978.

## Workflow follow-up

- Felix merges `docs/report-evidence`, then `docs/report-final`, into `DevEnv` through pull requests.
- Archive `report-evidence` first, then `report-final`.
