# Report: the hand-in pass (17–18 Dec)

OpenSpec change: [report-final](../../openspec/changes/report-final/proposal.md). Branch `docs/report-final`, off `docs/report-evidence`. Draft: [2026-12-17-draft-v7.md](../report/2026-12-17-draft-v7.md); v6 is kept.

## Goal

Get the report into a state that can be handed in:
- no placeholders;
- a character count anyone can run again;
- Felix's last reflection point in chapter 9;
- one proofread by Claude, then one by Felix.

## Inputs

- Felix's message of 17 Dec, which asked for:
  - a character count "just to be sure";
  - the name and class (Multimedie designer, MULKØ2025, Felix Koesgaard);
  - the reflection point on periodic quality checks and a library of his own taste and cheat sheets;
  - a proofread, in a spec proposal.
- Felix's correction the same day. "Cut out media editing for handover" meant that he has no time to process Nikita's photos before the exam, so the cutouts follow after the hand-in. The service itself stays.
- Draft v6, the decision log, `docs/handover.md`, and report-evidence's project-report spec (its length rule).

## Options and decisions

- **How to count.** The old one-off command counted the raw markdown (`**`, `###`, bullet marks) and gave exactly 24.000 for v6.
  - `docs/report/pdf-tools/count.py` strips the markdown and leaves out line breaks, quote lines, captions and table rows, as the length rule says. v6 is 23.385.
  - Rejected: counting the PDF's text, because it includes running heads, page numbers and hyphenation.
  - Rejected: counting Tabel 1, because the rule leaves tables out.
  - `build.py` now prints the count on every build.
- **The cutouts.** First reading: drop the service at hand-over. Felix corrected it. What changes is only the timing.
  - 6.1's third bullet now says the cutouts of her photos happen after the hand-in, before launch.
  - Figur 3's caption calls the right-hand photo a draft.
  - The photo row in `docs/handover.md` has the timing.
  - DD-67, the brand guide and the brand spec are unchanged. The dropped brand-identity delta is in the change's history (commit c3c0040e).
- **Chapter 9.** Felix's point is written from his own sentence, under "Grundregler er ikke nok". His "cheatsheets" became "snydeark", the word the report already uses in Bilag D. The draft marker is gone; Felix proofreads the wording himself.
- **Byline.** "Multimedie designer" is written "Multimediedesigner", one word, as Danish spells compound job titles.

## Claude's proofread of v7 (18 Dec)

Done after every content change except the parts waiting on Felix (below), in this order:
1. language;
2. terms;
3. numbers against their sources;
4. citations both ways;
5. references;
6. the forbidden-strings search;
7. anonymity.

Felix can reject any row.

| # | Section | Before | After | Why |
|---|---|---|---|---|
| 1 | 2.2 | Hvis intet kunne vise, at et valg var forkert, er det en holdning, og så kaldes det en holdning. | Hvis intet kan vise, at et valg er forkert, er det en holdning, og så kaldes det en holdning. | Tense: the rule is general, so present tense throughout. |
| 2 | 4 | efter 5½ til 7½ sparede timer | efter 5½ til 7⅓ sparede timer | Arithmetic: 2.200 / 300 = 7⅓ hours, which is the 220 orders at two minutes each; 7½ did not match. |
| 3 | 5.1 | og så fanger det ingenting. | og så fangede det ingenting. | Tense: the sentence is about the field as built, before the 17 Dec change. |
| 4 | 5.1 | Begge skrev begge felter i hånden; | Begge testpersoner skrev felterne i hånden; | "Begge skrev begge" read twice. |
| 5 | 5.1 | Efter lancering er tegnet, hvor mange bekræftelsesmails der kommer retur. | Efter lanceringen er tegnet, hvor mange bekræftelsesmails der kommer retur. | Danish: "efter lanceringen" (definite), as elsewhere in the report. |
| 6 | 5.2 | **Billedet fyldte mere, end det er.** | **Billedet fyldte mere end sin rolle.** | "mere, end det er" is not idiomatic; your meaning was "too much space compared to what it is". |
| 7 | 5.2 | Billedet er ikke produktet, det støtter valget og knappen, men første skærm viste pynten og gemte handlingen. | Billedet står ikke alene, det støtter valget og knappen, men første skærm viste kun billedet og gemte handlingen. | Contradiction: P6 says "Fotoene er produktet". Your own words were "not a standalone thing, a support to the CTA"; "pynten" also belittled the photo. |
| 8 | 5.2 | bad jeg mit kodeværktøj om noget uklart, at jeg kunne lide det live design, og fik en smal kolonne. | bad jeg mit kodeværktøj om noget uklart: at jeg kunne lide designet, som det så ud live, og fik en smal kolonne. | "det live design" is an anglicism; colon introduces what was asked. |
| 9 | 5.3 | Efter lancering er tegnet, hvor mange af dem, der når Stripes side, som også betaler. | Efter lanceringen er tegnet, hvor stor en del af dem, der når Stripes side, der også betaler. | Grammar: "hvor mange af dem ... som også betaler" did not hold together. |
| 10 | 6.1 | - **Ét foto per størrelse.** Anledningssiden viser den valgte størrelses foto, og en linje i billedet siger, hvilken størrelse og pris billedet viser, | - **Ét foto pr. størrelse.** Anledningssiden viser den valgte størrelses foto, og en linje i billedet siger, hvilken størrelse og pris det viser, | "per" against "pr." everywhere else; "billedet" twice in one sentence. |
| 11 | 7.1 | ▸ *Tabel 1: beslutning, succeskriterium, prøve, resultat eller hvad et udfald vil betyde (tæller ikke).* | ▸ *Tabel 1: beslutning, succeskriterium, prøve, resultat eller hvad et udfald vil betyde.* | "(tæller ikke)" was a note about the character count and would print in the caption. |
| 12 | 8 | Beløb gemmes som hele øre (250 kr. er 25000), fordi heltal aldrig afrunder forkert. | Beløb gemmes som hele øre (250 kr. er 25.000 øre), fordi heltal aldrig afrunder forkert. | Unit missing and Danish thousands dot. |
| 13 | 9 | Næste gang samler jeg alt, jeg kan finde ud af i starten, interview, konkurrenter og hendes arbejdsgang, og skitserer ud fra det, før noget bliver pænt. | Næste gang samler jeg i starten alt, jeg kan finde: interview, konkurrenter og hendes arbejdsgang. Så skitserer jeg ud fra det, før noget bliver pænt. | The list in the middle of the sentence read as part of the clause. |
| 14 | 9 | min smag, mine huskesedler og arket med spørgsmål. | min smag, mine snydeark og arket med spørgsmål. | Your word was "cheatsheets"; the report already calls them "snydeark" (Bilag D). |
| 15 | Bilag D | Beskrivelsen i cm skal udfyldes for hver størrelse; ordlyden er Felix' beslutning | Beskrivelsen i cm skal udfyldes for hver størrelse; ordlyden vælger jeg før lanceringen | The report is in your first person; "Felix' beslutning" was third person. |

Checked with no change needed:
- **Numbers:**
  - 76 decisions (`grep -c "^### DD-"`);
  - seven stories;
  - seven grounds in DD-67;
  - the 80 kr. fee (8000 øre in the schema tests);
  - MobilePay through Stripe;
  - the 281 backend tests (traced 16 Dec);
  - the three competitors in `ref/competitor/`;
  - ages 57 and 20 the same in 7.1 and Bilag D.
- **Citations:** all 16 author-year citations have an entry in Kilder, and every entry in Kilder is cited. The law and GDPR are cited by name.
- **Forbidden strings in the counted text:** no "—", no " – ", no "DD-", no paths and no backticks.
- **Anonymity:** no names of the test participants anywhere.

Left for Felix to judge, not changed:
- 5.2's heading says "fire gange", while Figur 2 says "de fem versioner": four changes to the first, scaled-up phone layout.
- "blomsterbinder" in the problem statement against "blomsterdekoratør" elsewhere.

## Still open before hand-in

- The two `[STATUS VED AFLEVERING]` placeholders (6.2 and Tabel 1) wait on Felix: either he merges `feature/monitoring-alerts` and runs the hand-over test, or the text says it has not been run.
- "Den er rettet" (7.1), "Rettet 17. dec." (Bilag D) and "det er rettet" (Bilag C) are true only once `fix/custom-amount-hint` is merged. "Browseren må udfylde første felt" needs `fix/email-repeat-autofill`. Neither branch is merged on 18 Dec.
- Felix's own proofread (task 4.6).

## How the result was checked

- **The count script:**
  - v6 gives 23.385 twice;
  - adding `**` around a sentence changes nothing;
  - the per-chapter counts add up to the total.
- **v7 after the proofread:** 23.868, which leaves 132 under 24.000. This is not the final count; it is taken again after the open items.
- **The PDF:** rebuilt with 35 pages. All pages were checked on a contact sheet, and the cover and chapter 9 at full size.
