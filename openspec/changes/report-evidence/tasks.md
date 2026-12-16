# Tasks

Owner in brackets: [F] Felix, [C] Claude, [N] Nikita. Dates are targets for the 20 Dec hand-in.

## 1. Decisions and base text (16 Dec)

- [ ] 1.1 [F] Put his edited draft v2 into the repo as `docs/report/2026-12-16-draft-v3.md` (or send it), so v3 starts from his text
- [ ] 1.2 [F] Decide the problem statement's wording and whether to use the kitchen analogy (design decision 5)
- [ ] 1.3 [F] Decide the wording of the desktop story's AI passage (red-team point E2)
- [ ] 1.4 [F] Decide the photo story's position: the cutouts as a launch pack she can do without, or a service he keeps on purpose (red-team point A)

## 2. Test round with people (17 to 18 Dec)

- [ ] 2.1 [C] Cut the kit to the 20-minute version of design decision 1: a one-page script in Danish and a note sheet with a row for how "Gentag e-mail" was filled (typed, pasted, browser)
- [ ] 2.2 [C] Freeze the build and the hi-fi set being tested as a version (`docs/design/versions/`), as design-process requires
- [ ] 2.3 [F] Recruit 3 to 5 people with the screener, at least one session on a laptop; note who they are in general terms (age band, device), never names
- [ ] 2.4 [F] Run the sessions on the live preview; fill one note sheet and one SUS form per person
- [ ] 2.5 [C] Write `docs/research/2026-12-16-usability-test/synthesis.md` from the sheets: task results as counts, SUS scores, findings with severity, and the state of each story's criterion
- [ ] 2.6 [C] Add each result to its decision log entry (DD-25, DD-64, DD-67, DD-75 and any other the test touches)

## 3. Buyer-side check (17 Dec)

- [ ] 3.1 [N/F] Ask Nikita for permission to go through her last 30 order conversations with her, on her phone
- [ ] 3.2 [F] Tally the topics on paper (price, date, delivery, size, photo, payment, other); copy nothing personal
- [ ] 3.3 [C] Write the counts into `docs/research/2026-12-16-buyer-messages/README.md`, or record that it was not possible and why
- [ ] 3.4 [N/F] Ask Nikita for the number of orders a month, and price the printer model at a Danish retailer, for the printer case (design decision 7)

## 4. Draft v3 (18 to 19 Dec)

- [ ] 4.1 [C] Chapter 1: the two-sided problem statement as Felix worded it
- [ ] 4.2 [C] Chapter 3: the buyer-side counts, or the limitation moved to chapter 9
- [ ] 4.3 [C] Each of the six stories ends in its state (confirmed, refuted, pre-launch risk), per design decision 6
- [ ] 4.4 [C] Chapter 7: replace 7.1 with the test results; rename the agent runs to "syntetisk persona-gennemgang"
- [ ] 4.5 [C] Chapter 8: the foundations at about 3,500 characters, including the withdrawal exemption (forbrugeraftaleloven § 18, stk. 2, nr. 4 and nr. 3, as the terms already say) and GDPR
- [ ] 4.6 [C] Chapter 6.2: the stopped-schedule blind spot and the 60-day pause, stated with what was done about them
- [ ] 4.7 [C] Chapter 4: the printer case, with the figures or with the missing inputs named
- [ ] 4.8 [C] Chapter 9: limitations (client-proxy bias if 3 failed, few participants, a test after the build, not before)
- [ ] 4.9 [C] Cut to fit: drop 2.2's repeated method steps and the Develop opening paragraph if needed

## 5. Checks before hand-in (19 Dec)

- [ ] 5.1 [C] Character count of the counted text is at most 24,000 (aim 22,500); record it in the process note
- [ ] 5.2 [C] No "—" or " – " in the text; pstack `unslop` rules applied; first person throughout
- [ ] 5.3 [C] Every number and quote traced to a test sheet, the decision log, a process note or the code
- [ ] 5.4 [F] Read the whole draft and approve it

## Workflow follow-up

- Product findings raised for their own branches if Felix agrees: `fix/repeat-email-autofill` (red-team B, decided by the test result in 2.5) and an emailed warning when the schedule stops (red-team C, in `monitoring-alerts`).
- Archive this change after hand-in; `project-report` and the design-process requirement move into `openspec/specs/`.
