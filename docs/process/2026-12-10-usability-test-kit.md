# Usability test kit, 10 Dec 2026

**Related:** [the kit](../research/2026-12-10-usability-test/README.md) · [agent walkthroughs](../research/2026-12-10-agent-walkthroughs/) · [Roadmap, usability test](../../ref/Roadmap.md)

## Goal

The usability test planned for 4 Dec (Roadmap) did not happen: no test persons were booked. Felix (10 Dec) wants it left open, but ready, so that if he gets people he can run it at once without planning anything.

## Inputs

- The Roadmap: 3–5 people, on a phone, against the local build, think-aloud, customer flow only (changed 27 Nov), plus a live-site run (2 Dec).
- The decision log: about 30 decisions whose "Test:" line names a usability task or question. These became the tasks, so the test answers questions we already asked instead of new ones.
- The owner interview guide (27 Nov): the setup for running the local build on a phone, reused rather than repeated.

## Options considered

- **Unmoderated remote test** (a tool records people at home). Rejected: the Roadmap changed to a watched test on 27 Nov because a test you cannot see gives scores without reasons, and paid tools take days to recruit.
- **Moderated think-aloud, 3–5 people** (chosen). NN/g's finding that five users find most problems; the Roadmap already allows three if they show the same top issues.
- **Questionnaire after the test:** SUS (10 items, benchmark of 68) against UMUX-Lite (2 items, quicker). Chose SUS, because its benchmark lets the report say how the shop compares, and five minutes is affordable. *Opinion*, with SUS's evidence base behind it.
- **A score after each task:** SEQ (one question, 1–7). Cheap, and it shows which task felt hard even when it was finished.
- **The agent walkthroughs** run the same four core scenarios today. They do not replace people (an agent cannot be confused or distrustful in the human way), but problems both find are strong evidence, and the synthesis template marks them.

## Decisions

- Tasks are scenarios, never instructions (NN/g, "Write better qualitative usability tasks"), so the test measures whether people find the way, not whether they can follow orders.
- Fake recipient and test card on paper, so nobody types personal data (GDPR: no personal data is collected beyond the notes, and recording only with consent, deleted after the project).
- Every task names the decisions it tests, so results go straight into the decision log.
- One laptop session, because several decisions (DD-28 to DD-32, DD-64, DD-69) are tested only there.

## How it was checked

- Every decision number in the script was checked against the decision log (the first draft had wrong numbers from memory; corrected before commit).
- The Danish UI words the script relies on ("til en anden", "Anden dato", "Se alle", "Læg i kurven", "i løbet af dagen", "Månedens buket") were checked in the frontend source.
- Not yet checked: a dry run with one person. The first session doubles as the pilot; if a task confuses because of its wording, change the wording and note it.

## Open questions

- Who are the participants, and when? (Felix)
- Local or live? Local shows the emails; live tests the real domain. The README prefers local, following the Roadmap.
