# Tasks

[C] is Claude's task and [F] is Felix's. Work happens on `docs/report-final`.

## 1. The count script

- [ ] 1.1 [C] Write `docs/report/pdf-tools/count.py` (design decision 1). It prints the total, the margin to 24,000 and a count per chapter. Verify: run it on v6. The total is 23,498, and it is the same on a second run. Adding `**` around a sentence changes nothing.
- [ ] 1.2 [C] Make `build.py` print the count line after building. Verify: a build of v6 prints the same total as 1.1.

## 2. No cutout service after hand-over

- [ ] 2.1 [C] Copy `ref/brand/brand-guide.md` to `ref/brand/versions/brand-guide-1.2.md` (keep the existing file if it is already identical). Then change the guide's Cutouts line to: no cutout service after hand-over; the template and the shooting distance are the recommended method; her own uploads are accepted, and only the uniform ground is lost. Bump it to 1.3. Verify: a diff shows only that line and the version.
- [ ] 2.2 [C] `docs/handover.md`: in the photos row, remove "Agree how the cutout service continues" and say the photos go up as she takes them. In the template row, export a copy for her at hand-over instead of keeping it with Felix. Verify: a search for "cutout service" in the file finds nothing.
- [ ] 2.3 [C] Add an amendment to DD-67 in `docs/design-decisions.md`, dated 17 Dec: what changes, what stays, and Felix's reason if he gives one. Verify: the original decision text is unchanged in the diff.
- [ ] 2.4 [C] Reword the cutout scenario in report-evidence's project-report delta: the photo story says there are no cutouts after hand-over and what is lost. Verify: `openspec validate report-evidence` and `openspec validate report-final` both pass.
- [ ] 2.5 [C] Check `docs/owner-manual.md` for any promise of cutouts, and add one line saying photos go up as she takes them, with a link to the shooting-distance guide. Verify: a search for "fritl" and "cutout" in the manual finds no promise.

## 3. Draft v7

- [ ] 3.1 [C] Copy v6 to `docs/report/2026-12-17-draft-v7.md`; v6 is unchanged. Verify: `git diff --stat` shows v6 untouched.
- [ ] 3.2 [C] Byline: "Felix Koesgaard · Multimediedesigner, MULKØ2025 · December 2026". Remove the note to Felix at the top. Verify: lines 1 to 7 hold no brackets.
- [ ] 3.3 [C] 6.1: rewrite the third bullet (design decision 2). Check that Bilag B's P6 row and Figur 3's caption still hold. Verify: no sentence in v7 promises cutouts after hand-over.
- [ ] 3.4 [C] Chapter 9: remove the draft marker and add Felix's paragraph on periodic quality checks and a library of his own taste and cheat sheets (design decision 4). Verify: the paragraph uses only claims from his 17 Dec message.
- [ ] 3.5 [F] By 19 Dec, either merge `feature/monitoring-alerts` and run the hand-over test, giving the result to Claude, or say it will not be run.
- [ ] 3.6 [C] Fill both `[STATUS VED AFLEVERING]` placeholders with the observed result or "Ikke prøvet før aflevering" (design decision 3). Verify: a search for `[STATUS` finds nothing.
- [ ] 3.7 [F] Merge `fix/custom-amount-hint` and `fix/email-repeat-autofill` through pull requests.
- [ ] 3.8 [C] Check that both are merged with `git merge-base --is-ancestor`. For any that is not, change the "rettet" sentences in 7.1 and Bilag D as the design's risk says. Verify: every "rettet" in v7 matches a merged branch, or says it is not merged.
- [ ] 3.9 [C] Run `count.py`. If the total is over 24,000, cut as design decision 5 says. Verify: the total is at most 24,000.

## 4. Proofread (last, after every task in 2 and 3)

- [ ] 4.1 [C] Proofread v7 in the order of design decision 6, and log each correction as before, after and why in the process note. Verify: the log exists, and the forbidden-strings search finds nothing in the counted text.
- [ ] 4.2 [C] Check citations in both directions: every author and year in the text is in Kilder, and every entry in Kilder is cited. Verify: the script's two lists match.
- [ ] 4.3 [C] Run the count again after the proofread and write the number, date and file name in the process note. Verify: the total is at most 24,000.
- [ ] 4.4 [C] Build the v7 PDF, check every page on a contact sheet, and look at changed pages at full size. Verify: no overflow, the byline is right on the cover, and Tabel 1 shows no placeholder.
- [ ] 4.5 [C] Write the process-note section for this change: the goal, the cutout decision, the count method and the proofread log. Link it from design.md. Commit. Verify: `git status` is clean, and Felix is told the branch is ready to push.
- [ ] 4.6 [F] Read v7 in full, change any wording in chapter 9 that is not yours, and approve it, or send changes, which means 4.1 to 4.4 run again for those passages.

## Workflow follow-up

- Felix merges `docs/report-evidence`, then `docs/report-final`, into `DevEnv` through pull requests.
- Archive `report-evidence` first, then `report-final`.
