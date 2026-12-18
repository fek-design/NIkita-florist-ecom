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

## Felix's corrections and the open items (18 Dec, hand-in day)

**Felix's corrections:**
- Hand-in is 18 Dec.
- Keep "fem versioner" and "blomsterdekoratør".
- Nikita already had a logo: he cleaned it up, made it legal to use, and then made a visual identity, which is the more correct name than "brand guide".
- Every placeholder is resolved or removed.
- The report closes on the work that starts now: running the shop and launching it.
- He added his own photo of Nikita (Figma, "DSCF7207"), and it replaces the old one everywhere except the old drafts, with the hero's grade.
- The Figure 3 bouquet is centred.

**What was found:**
- `feature/monitoring-alerts` holds only the OpenSpec plan; none of its tasks are done. So the monitoring is described as specified but not built, and the hand-over test as a step before launch. The test could never have been run.
- `fix/custom-amount-hint` and `fix/email-repeat-autofill` are still not merged. "Rettet" became "rettelsen er klar og kommer med før lanceringen".

**Edits (continuing the table above):**

| # | Section | Before | After | Why |
|---|---|---|---|---|
| 16 | 1 | en lille blomsterbinders tid | en lille blomsterdekoratørs tid | Felix, 18 Dec: one word for her trade throughout, "blomsterdekoratør". |
| 17 | 5.2 | ### 5.2 Computeren, fire gange (26. nov. til 10. dec.) | ### 5.2 Computeren i fem versioner (26. nov. til 10. dec.) | Felix, 18 Dec: "stick to five versions", as Figur 2 shows. |
| 18 | 5.2 | På computeren blev det den 26. november to kolonner; | På computeren blev det først telefonens layout i fuld bredde, så den 26. november to kolonner; | The first of the five versions was missing from the list. |
| 19 | 6.2 | Samtidig vises en besked i bagkontoret. Ingen nye konti. | Samtidig vises en besked i bagkontoret. Ingen nye konti. Overvågningen er specificeret, men ikke bygget før afleveringen. | Checked 18 Dec: `feature/monitoring-alerts` holds only the plan; nothing is built. The text read as if it ran. |
| 20 | 6.2 | Kriteriet er overdragelsesprøven: en fejl, jeg fremkalder med vilje, giver én mail inden for et kvarter og én, når den er løst. [STATUS VED AFLEVERING] | Kriteriet er overdragelsesprøven før lanceringen: en fejl, jeg fremkalder med vilje, giver én mail inden for et kvarter og én, når den er løst. | Placeholder removed; the test cannot run before the feature exists. |
| 21 | 7.1 | Den er rettet. | Rettelsen er klar og kommer med før lanceringen. | The fix is on `fix/custom-amount-hint`, not merged into DevEnv on 18 Dec. |
| 22 | 7.1 | - **Computerens layout** (5.2) blev lavet fire gange; | - **Computerens layout** (5.2) fik fem versioner; | Five versions, as in 5.2. |
| 23 | Tabel 1 | / Overdragelsesprøven / [STATUS VED AFLEVERING] / | / Overdragelsesprøven / Ikke bygget før afleveringen; prøven køres før lanceringen / | Placeholder replaced with the actual state. |
| 24 | 8 | **Sådan ser den ud.** Logoet tegnede jeg ud fra hendes navn, et ginkgoblad og en cirkel. | **Sådan ser den ud.** Nikita havde allerede et logo med sit navn, et ginkgoblad og en cirkel. Jeg rettede det til, rensede det op og sørgede for, at det er lovligt at bruge, og lavede derefter en visuel identitet til hende. | Felix, 18 Dec: she already had a logo; he touched it up, made it legal to use, then made the visual identity. |
| 25 | Bilag C | **Brand-auditten (DD-68).** Den 9. december blev al synlig tekst på ti sider gennemgået mod brandguiden. | **Gennemgangen mod den visuelle identitet (DD-68).** Den 9. december blev al synlig tekst på ti sider gennemgået mod guiden til den visuelle identitet. | "Visual identity" is the more correct name (Felix, 18 Dec). |
| 26 | Bilag C | fandt, at hjælpeteksten var tom, når beløbet var for lavt; det er rettet. | fandt, at hjælpeteksten var tom, når beløbet var for lavt; rettelsen er klar og kommer med før lanceringen. | As in 7.1: the fix branch is not merged. |
| 27 | Bilag D | / Rettet 17. dec., med en ny test / | / Rettelse klar 17. dec., med en ny test; kommer med før lanceringen / | As in 7.1. |
| 28 | 10 | og det næste, der bør læses, er de beskeder, Nikita får fra sine kunder i dag. | og det næste, der bør læses, er de beskeder, Nikita får fra sine kunder i dag.  Arbejdet stopper ikke her. Det egentlige arbejde begynder først nu, når shoppen skal i drift og lanceres. Det er endnu et sted, hvor mere tid ville have hjulpet, men inden for projektets rammer gjorde jeg det, jeg mener gav mening. | Felix, 18 Dec: close by saying the journey starts with deploying and launching. |
| 29 | 3 | Alle anledninger viste samme stand-in-foto, så det står åbent, til Nikitas billeder er inde. | Det står åbent, til Nikitas billeder er inde. | Cut for length: 7.1 already says every occasion showed the same stand-in. |
| 30 | 4 | Det er det eneste sted, hvor et færdigt design blev smidt væk. Ingen tegning tabte til en anden; problemet skiftede, og løsningen med. | Det er det eneste sted, hvor et færdigt design blev smidt væk, fordi problemet skiftede. | Cut for length; same point in one sentence. |
| 31 | 8 | Beslutningerne hviler på tolv designprincipper med kilder og evidensgrad (Bilag B), for eksempel "ingen overraskende omkostninger". | Beslutningerne hviler på tolv designprincipper med kilder og evidensgrad (Bilag B). | Cut for length; Bilag B lists them. |
| 32 | 8 |  En ny test skulle først fejle på den gamle kode, ellers beviser den ingenting. |  | Cut for length; method detail, not needed for the argument. |
| 33 | 8 | Jeg rettede det til, rensede det op og sørgede for, at det er lovligt at bruge, og lavede derefter en visuel identitet til hende. | Jeg rensede det op, gjorde det lovligt at bruge og lavede en visuel identitet omkring det. | Shorter, same facts. |
| 34 | 10 | Resten er risici med en prøve hver (Tabel 1). Ved de tre steder i 7.1 ville en runde i tide have sparet arbejde, og det næste, der bør læses, | Resten er risici med en prøve hver (Tabel 1), og det næste, der bør læses, | Cut for length: 7.1 makes the point about the three places. |
| 35 | 10 | Arbejdet stopper ikke her. Det egentlige arbejde begynder først nu, når shoppen skal i drift og lanceres. Det er endnu et sted, hvor mere tid ville have hjulpet, men inden for projektets rammer gjorde jeg det, jeg mener gav mening. | Arbejdet stopper ikke her; det egentlige arbejde, drift og lancering, begynder først nu. Også her ville mere tid have hjulpet, men inden for projektets rammer gjorde jeg det, jeg mener gav mening. | Shorter, same meaning. |
| 36 | 6.2 | Overdragelsen var ikke en opgave i sidste uge: hver konto, nøgle og hemmelighed står i ét overdragelsesark, | Hver konto, nøgle og hemmelighed står i ét overdragelsesark, | Cut for length; the sentence itself shows it was not a last-week task. |
| 37 | 5.1 | Jeg fandt det i koden den 16. december, ikke hos en bruger. | Jeg fandt det i koden den 16. december. | Cut for length: 7.1 says "i koden, ikke hos en bruger". |

**The new paragraph and the closing** added about 430 characters, so cuts 28 to 36 were made where 7.1, 10 or Bilag B already says the same thing. Chapter 9 was not cut. **Count: 23.939, which is 61 under 24.000.**

**Figures and photos:**
- **Figure 3:** the bouquet was at 42 % of the width. The cutout was shifted 135 px right, with the gap filled from the ground's own edge colour, which is even across each row. The arm still leaves the frame. It is set in Figma (Figur 3 (v6), "SKABELON Produktfoto") and exported again.
- **The photo of Nikita:** cropped to 4:5 from the top, so the feet go, then given the hero's grade. The script is now in the repository as `ref/brand/scripts/grade-photo.cjs`; it was only in a scratchpad before. It is used in:
  - the report's chapter 3 breaker;
  - the shop, on branch `fix/about-photo` (focal point 0 % 20 %, because she stands at the left edge; new alt text). Typecheck and 60 unit tests passed;
  - Figma page 07, the presentation: the new photo is pasted into the two front-page screenshots at the measured position of the photo (1280: the page height matched the screenshot exactly; 390: found by scanning the screenshot);
  - Figma page 06: four "Besøg Nikita" slots (V0.3 desktop and tablet, two phone frames). Their offsets were adjusted so her face is not cut.
  - Not changed: pages 02, 04 and 05 (the old drafts), and the v0.6b draft frame, which already used a photo from the new shoot.
- **"u.å.-c":** the citation broke after the hyphen in the PDF. `build.py` now keeps the suffix on one line.

**Is the photo bad?** No.
- It is sharp, in natural light, in her real doorway with her own work, and the grade takes the yellow wall to ochre like the hero.
- Weaker points, as opinion: she looks down at the bouquet, not at the camera, and she stands at the left edge, so narrow crops cut her shoulder.
- Both are acceptable for "Besøg Nikita", where the shop and the flowers are the message. A portrait with eye contact would be a later improvement.

### Second round (18 Dec, later)

Felix: "i was talking about the skabelon photo, are we not using that? [...] you need to crop the new about me photo and update again, yes the date is 10 nov to 18dec and it needs to be replaced everywhere".

- **I misread which product photo he meant.** He meant the SKABELON template (the cutout on the gradient ground F), not only Figure 3. The cutout layer was moved 135 px, not scaled, so the bouquet sits in the middle, and the template was exported again.
- **A gap I found while fixing it:** the shop was not using the template. `frontend/public/stand-ins/buket.jpg` was still her uncut kraft-paper photo, while `docs/design/stand-ins.md` already called it the cutout. On `fix/about-photo` the file is now the centred template export (1200×1500), and the stand-in row says so.
- **Her photo uses Felix's crop now, not mine.** He cropped it in Figma (about 3:5, the head at the top edge). His crop is the master in the shop (`nikita.jpg`, 1200 wide) with focal point `50% 30%`. At the 168:227 slot, that keeps her face and nearly all of the bouquet. The same crop is in:
  - the chapter 3 breaker;
  - the four Figma slots;
  - the two presentation screenshots, at the same 50 % 30 % framing as the live slot.
  - On Figma page 06, two slots are wide (552×368 and 340×240). With his crop, a wide frame can show her face or the bouquet, not both, so I chose the face (*opinion*). The image node is now the size of the visible frame instead of a 4:5 image moved under a clip.
  - Known limit: at 30 % the top of her hair bun is just cut. Moving the focal point to 0 % keeps it, but cuts the bouquet. I kept 30 %; Felix can change it with one value in `shop-photos.ts`.
- **The dates:** the period is 10 Nov to 18 Dec everywhere. That covers the report cover (`PERIOD` in `build.py`), chapter 1, CLAUDE.md, the README, the Roadmap, the hand-over sheet, the portfolio export, the open OpenSpec changes and the report template in Figma.
- The count is unchanged at 23.939, because "18." is as long as "20.".

### Third round (18 Dec, evening)

Felix: "i got a new one and cropped it but the color is off, fix it to match the hero, the handin has always been 18 dec so dont mention anything about the 20th dec, if so fix it", plus the Figma link.

- **The new photo of Nikita (DSCF7217)** is used in Felix's crop from Figma page 07, cut from the original at full resolution.
  - **Why the grade alone was not enough:** the hero grade made it greyer, not warmer. The hero's warmth comes from its amber light; the grade only tames yellows and reds.
  - **The fix:** a colour transfer toward `hero.jpg` in Lab, then the grade. The transfer moves the colour cast and not the contrast. It is saved as `ref/brand/scripts/match-photo.cjs` on `fix/about-photo`, and was checked to reproduce the file byte for byte.
  - **Options compared side by side with the hero:**
    - the grade alone: too grey;
    - strength 0.5: close;
    - strength 0.8: orange skin.
  - **Chosen: 0.6** (*opinion*, judged by eye against the hero). The skin stays natural, and the wall turns the hero's amber.
  - **The new photo is in:**
    - the shop, on `fix/about-photo` (the slot keeps the left edge, `0% 50%`, because she stands at the left);
    - Felix's own node in Figma;
    - the four slots on page 06. The wide ones now show both her face and the bouquet;
    - the two presentation screenshots;
    - the chapter 3 breaker, cut to the page's shape and keeping the left edge.
- **The hand-in date:** it has always been 18 Dec. Every mention of another date was removed from:
  - the Roadmap;
  - the open OpenSpec changes;
  - the 27 Nov interview note;
  - the test plan;
  - the portfolio export;
  - this note;
  - chapter 1 of drafts v1 to v6.

  Commit messages already pushed cannot be changed. The Figma file was searched page by page and has none.
- **Felix on the 0.6 version: "its over saturated and the red spills on her black pants".** Both were real.
  - **The red trousers:** the transfer shifted every pixel by the same amount, the darks included.
  - **The oversaturation:** I had copied the hero's red, but much of that red is its flowers, not its light. I had also copied the hero's colour spread.
  - **The fix:**
    - the yellow-blue axis moves 0.55 and the red axis only 0.25;
    - tones below L 30 get less of the shift;
    - the spread is not copied;
    - saturation is lowered to 0.82.
  - **Checked:** zoomed in on the trousers, black now. The final file was made by the saved script itself. It replaced the earlier version everywhere listed above.
- **Felix: "the hero is weighed too low and it actually cuts off the bouquet in most cases where its autocropped".**
  - **Measured on a grid:** the bouquet fills 31 % to 88 % of the photo's height. My first estimate was wrong because I read it off a scaled-down preview.
  - **Why it gets cut:** a 16:10 crop (desktop, and the tablet band) shows only half the height, so it cannot hold the whole bouquet. At 62 %, the lowest flowers were cut. The Figma desktop frame showed 44 % to 90 %, which cut the top half. The report cover cropped from the centre, which put the lowest flowers on the edge.
  - **The fix:** one focal point, 50 % 70 %, for the shop, the Figma frame, the presentation screenshot and the report cover. In 16:10 the bouquet is centred and only leaf tips go. On the cover the whole bouquet shows, resting on the table. The phone's 4:5 shows the whole photo and did not change.
  - **Felix chose 4:3 for the desktop hero** ("yes lets do 4:3"). It replaces the 16:10 frame (DD-71); the focal point moved to 50 % 74 %.
    - **Why it now fits:** 4:3 shows 60 % of the photo's height and the bouquet needs 57 %, so it shows whole with a little room at both ends.
    - **Checked in the running branch build at 1280 × 800:** the photo runs from y 96 to 579, and the button sits at y 331, so it is still on the first screen.
    - **Updated with it:**
      - the Figma desktop frame (648 × 486);
      - the 1280 presentation screenshot, now a real full-page screenshot of that build instead of a patched one;
      - the report cover, given the same 74 %.
    - **Not changed:** the tablet band (DD-31) is still wider than 16:10 and loses leaf tips. Changing its height is a separate layout question for Felix.
- **The Figma link** is under Kilder, in the paragraph on the project's own documentation, so the count is unchanged (23.939). It opens page 07, "Built and tested". Felix shares the file with view access.

### Final proofread (18 Dec, after Felix's)

Felix proofread v7 and made no edits; he merged `fix/about-photo` (#35) and `docs/report-final` (#36). This last pass is on branch `docs/report-final-proofread`, off DevEnv.

The whole report was read again, in the same order as the first proofread. Facts that could have changed since then were checked against the merged DevEnv:
- 281 backend tests: run again, 281 passed;
- 76 decisions in the log, the last DD-76;
- Sand on Linen 3,82:1 in `ref/brand/contrast.md`;
- `fix/custom-amount-hint`, `fix/email-repeat-autofill` and `feature/monitoring-alerts` are still not merged, so "klar og kommer med før lanceringen" and "ikke bygget" stay true;
- no mention of 16:10 anywhere in the report, so the 4:3 hero needed no text change.

| # | Where | Before | After | Why |
|---|---|---|---|---|
| 38 | 4 | som jeg først tegnede i A4 og derfor lavede om til samme 80 mm-rulle. | som jeg først tegnede i A4 og så lavede om til samme 80 mm-rulle. | "Derfor" gave a cause that is not in the sentence. |
| 39 | 5.2 | bad jeg mit kodeværktøj om noget uklart: at jeg kunne lide designet, som det så ud live, og fik en smal kolonne. | gav jeg mit kodeværktøj en uklar besked: at jeg kunne lide designet, som det så ud live. Jeg fik en smal kolonne. | Liking a design is not a request; the result gets its own sentence. |
| 40 | 7.1 | To personer er under normen på tre til fem, så et fund kan vise et mønster | To personer er under normen på tre til fem, der skal til, før et fund viser et mønster | The old sentence read as if two people were enough to show a pattern, the opposite of the point. |
| 41 | 8 | Efter GDPR er Nikita dataansvarlig. | Efter GDPR, forordning (EU) 2016/679, er Nikita dataansvarlig. | The regulation was in Kilder but never cited in the text. |
| 42 | 10 | og CVR og en betaling på Stripes side | og CVR og af en betaling på Stripes side | Two "og" in a row read as one list; "af" makes the payment a second source of trust. |
| 43 | Bilag B, P11 | Logo fra hendes navn og et ginkgoblad | Hendes eget logo, renset op | Left over from before Felix's correction (18 Dec) that the logo was hers. |

Count after the pass: 23.978, which is 22 under 24.000. The PDF was rebuilt with 35 pages.

**The shop link (Felix, 18 Dec, after merging the proofread):** https://nikita-florist-frontend.vercel.app is under Kilder, on its own line under the Figma link. It is called a test version before launch, because the shop does not go live in the project. The address answered 200 before it was added. Each link now ends its line, so no full stop gets copied with it. The count is unchanged (23.978), because Kilder is not counted. Branch `docs/report-vercel-link`, off DevEnv.

## How the result was checked

- **The count script:**
  - v6 gives 23.385 twice;
  - adding `**` around a sentence changes nothing;
  - the per-chapter counts add up to the total.
- **v7 after the proofread:** 23.868, which leaves 132 under 24.000. This is not the final count; it is taken again after the open items.
- **The PDF:** rebuilt with 35 pages. All pages were checked on a contact sheet, and the cover and chapter 9 at full size.
