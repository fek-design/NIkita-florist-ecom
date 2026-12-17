# Design: report-final

## Context

Draft v6 is on `docs/report-evidence`, which has been pushed but not merged. This change is on `docs/report-final`, branched from it, because v6 is not on `DevEnv` yet. The report is built by `docs/report/pdf-tools/build.py`, which puts the markdown into Figma template D, and then `pdf.mjs`. The length rule is in report-evidence's project-report delta: at most 24,000 characters including spaces. Cover, contents, breakers, figures, captions, decision cards, tables, sources and appendices do not count. The reasons for each change are in proposal.md.

## Goals / Non-Goals

**Goals:**
- A draft that can be handed in as it stands: no placeholders, a count anyone can run again, and one proofread after the last content change.
- The text and the docs agree that there are no cutouts after hand-over.

**Non-Goals:**
- Merging the three branches the report depends on. Felix merges them through pull requests. The tasks only check that it has happened.
- The editable 5,000 kr. ceiling. It is already planned in `custom-amount` 5c. If it is built before hand-in, the proofread checks that the report says nothing that contradicts it.
- New figures or Felix's decisions on the Figma proposals (report-evidence 4b.8 and 4d.7). Those stay open there.

## Decisions

**1. The count strips markdown, and tables stay out.**
- The old command counted the raw markdown, so `**`, `### ` and `- ` were counted as text. That gave 24,000 for v6, against 23,498 of real text.
- The new script removes these before counting:
  - quote lines (the note to Felix and the decision cards);
  - `▸` caption lines;
  - table rows;
  - heading marks;
  - bullet marks;
  - `---` rules;
  - `*` marks;
  - link syntax.
- Line breaks are not counted, which matches how a word processor counts characters with spaces in running text.
- Rejected: counting the PDF's extracted text. It includes running heads, page numbers and hyphenation, and it varies with the layout.
- Rejected: counting Tabel 1. The spec already excludes tables, and including it gives 24,602.

**2. No cutout service, and the brand guide is kept rather than deleted.**
- What changes is the ongoing work after hand-over, not the photo direction.
- The template, gradient F and the shooting distance stay as the recommended method. Anyone, Felix included, can still use them.
- Nikita's own uploads are accepted and lose only the uniform ground. DD-45 already allows that, so no code changes.
- The brand guide becomes version 1.3, and 1.2 is copied to `ref/brand/versions/` first, as earlier versions were.
- DD-67 gets an amendment paragraph dated 17 Dec. The original decision is not rewritten.
- The report's 6.1 still describes the cutouts as what was designed and tested, because they were. It then says they do not continue after hand-over, and why.
- Felix's reason for the cut is not written down yet; the 17 Dec message only says "after all". The amendment uses his reason if he gives one in review. Otherwise it records only the decision.

**3. The monitoring status is stated honestly, whatever happens.**
- If Felix merges `feature/monitoring-alerts` and runs the hand-over test (cause a failure, get one mail within 15 minutes and one when it is solved) before 19 Dec, the two placeholders get the observed result.
- Otherwise the result reads "Ikke prøvet før aflevering". The spec forbids leaving or guessing it.

**4. Chapter 9 stays Felix's.**
- His new point goes in as a short paragraph built from his own sentence, in the first person, with no added claims.
- The existing points stay, because he says they fit.
- The draft marker goes, but the task list keeps "Felix reads chapter 9 and changes any wording that is not his".

**5. Room for the new paragraph comes from the margin, then from cuts.**
- With the clean count, v6 has 502 characters spare.
- Changes that add characters: Felix's paragraph (about 450), the honest monitoring sentence and the reworded 6.1 bullet.
- Changes that remove characters: the draft marker in chapter 9 (about 170).
- If the total goes over, cuts come first from repeated phrasing found in the proofread, then from Bilag-able detail in 7.1. Chapter 9 is never cut.

**6. The proofread is a separate, last pass with a log.**
- It runs on v7 after every content task, in a fixed order:
  1. language;
  2. terms;
  3. numbers and quotes against their sources;
  4. citations in both directions;
  5. references;
  6. the forbidden-strings search (`—`, ` – `, `DD-`, paths, `[A-Z`);
  7. anonymity.
- Each correction is logged as "before, after, why" in the process note, so Felix can reject any of them.
- Two fixes already known:
  - "per størrelse" (6.1) against "pr. størrelse" (Tabel 1, Bilag B); the report uses "pr.";
  - "Multimedie designer", spelled as one word.

## Risks / Trade-offs

- [The report says "rettet" while the fix branches are unmerged] → A task checks `git merge-base --is-ancestor` for each branch on 19 Dec. If one is still unmerged, the sentence becomes "rettet i en gren, der flettes ind før lancering".
- [Proofread changes push the count over 24,000] → The count runs after the proofread as the last step (spec scenario "A content change after the proofread").
- [Cutting the cutout service weakens 6.1's story] → It strengthens the "Contradictions" requirement instead: the shop no longer depends on the author for photos. The report says what is lost (the uniform ground), and that the size has to be described in words, as the test already showed.
- [Felix wants to word chapter 9 differently] → His review of v7 is a task, and no PDF is final before it.

## Migration Plan

Nothing to deploy. After Felix approves v7:
1. He merges `docs/report-evidence` into `DevEnv`, then `docs/report-final`.
2. Both changes are archived, report-evidence first, so the project-report spec is created before this change adds to it. ADDED works in either order.

## Open Questions

- Felix's reason for cutting the cutout service, if he wants it in DD-67's amendment. It does not change the tasks.
