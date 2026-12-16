# Tasks

Owner in brackets: [F] Felix, [C] Claude, [N] Nikita. Dates are targets for the 20 Dec hand-in.

## 1. Decisions and base text (16 Dec)

- [ ] 1.1 [F] Put his edited draft v2 into the repo as `docs/report/2026-12-16-draft-v3.md` (or send it), so v3 starts from his text
- [x] 1.2 [F] The problem statement is two-sided and carried by the kitchen analogy (Felix, 16 Dec); he adjusts the draft wording in design decision 5
- [x] 1.3 [F] The desktop story ends as a lesson: mobile first still means designing the desktop on purpose (Felix, 16 Dec; design decision 5b)
- [ ] 1.4 [F] Decide the photo story's position: the cutouts as a launch pack she can do without, or a service he keeps on purpose (red-team point A)
- [x] 1.5 [F] One test with one person; buyer-side research out of scope and named as a limitation (Felix, 16 Dec)

## 2. The test (17 or 18 Dec)

- [x] 2.1 [C] A 20-minute script in Danish and a one-person note sheet, with a row for how "Gentag e-mail" was filled (`docs/research/2026-12-16-usability-test/`)
- [ ] 2.2 [C] Before the session, freeze the build and the hi-fi set being tested as a version (`docs/design/versions/`), as design-process requires
- [ ] 2.3 [F] Find one participant with the screener; note age band, phone and flower-buying habit, never a name
- [ ] 2.4 [F] Run the session on the live preview; fill the note sheet and the SUS form
- [ ] 2.5 [C] Write `docs/research/2026-12-16-usability-test/synthesis.md` from the sheet: what the person did per task, the SUS score, the problems, and the state of each story's hypothesis
- [ ] 2.6 [C] Add the results to their decision log entries (DD-25, DD-64, DD-67, DD-75 and any other the session touched)

## 3. Figures for the printer case (17 Dec)

- [ ] 3.1 [N/F] Ask Nikita for the number of orders a month, and price the printer model at a Danish retailer (design decision 7)

## 4. Draft v3 (18 to 19 Dec)

- [ ] 4.1 [C] Chapter 1: the two-sided problem statement with the kitchen analogy, as Felix worded it
- [ ] 4.2 [C] Each of the six stories ends in its state (confirmed, refuted, pre-launch risk), per design decision 6
- [ ] 4.3 [C] Chapter 5.2: the desktop story ends in the lesson of design decision 5b
- [ ] 4.4 [C] Chapter 7: replace 7.1 with the test result; rename the agent runs to "syntetisk persona-gennemgang"
- [ ] 4.5 [C] Chapter 8: the foundations at about 3,500 characters, including the withdrawal exemption (forbrugeraftaleloven § 18, stk. 2, nr. 4 and nr. 3, as the terms already say) and GDPR
- [ ] 4.6 [C] Chapter 6.2: the stopped-schedule blind spot and the 60-day pause, with what was done about them
- [ ] 4.7 [C] Chapter 4: the printer case, with the figures or with the missing inputs named
- [ ] 4.8 [C] Chapter 9: the limits (client-proxy bias, one participant, a test after the build instead of before)
- [ ] 4.9 [C] Chapter 10: the conclusion names what more time would have bought (more participants, testing before building, buyer evidence)
- [ ] 4.10 [C] Cut to fit: drop 2.2's repeated method steps and the Develop opening paragraph if needed

## 5. Checks before hand-in (19 Dec)

- [ ] 5.1 [C] Character count of the counted text is at most 24,000 (aim 22,500); record it in the process note
- [ ] 5.2 [C] No "—" or " – " in the text; pstack `unslop` rules applied; first person throughout
- [ ] 5.3 [C] Every number and quote traced to the note sheet, the decision log, a process note or the code
- [ ] 5.4 [F] Read the whole draft and approve it

## Workflow follow-up

- Product findings raised for their own branches if Felix agrees: `fix/repeat-email-autofill` (red-team B, informed by the test result in 2.5) and an emailed warning when the schedule stops (red-team C, in `monitoring-alerts`).
- Archive this change after hand-in; `project-report` and the design-process requirement move into `openspec/specs/`.
