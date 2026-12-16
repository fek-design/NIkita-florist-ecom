# Usability test kit, ready to run (10 Dec 2026)

**For:** Felix, running a moderated test with 3–5 people at short notice.
**Status:** prepared, not run. When it has been run, fill in [synthesis.md](synthesis.md) and log the findings in [the decision log](../../design-decisions.md).
**Related:** [Roadmap, usability test](../../../ref/Roadmap.md) · [agent walkthroughs, same tasks](../2026-12-10-agent-walkthroughs/) · [owner interview guide (how to run on a phone)](../2026-11-27-owner-interview-guide.md)

## Why test at all (problem, conclusion, success measure)

- **Problem:** every screen was designed from proven patterns (Baymard, NN/g) and argued in the decision log, but no real customer has ordered on it yet. The decision log holds about 30 "Test: in the usability test, …" lines that are still open.
- **What the test settles:** whether a first-time customer can buy a bouquet on a phone without help, and which of those open decision tests pass.
- **Success measure:** at least 4 out of 5 people (or 3 out of 3) finish the core tasks T1–T3 without help, with an SEQ of 5 or more; a SUS of 68 or more (the industry average); and no severity 3–4 problem left unfixed.

## What this test is for, and what it is not

The agent walkthroughs are the **quantity tests**: they find the technical bumps customers would hit once the shop is live, and those are fixed as bugs. This test with people is the **UX test**: it finds what people understand, trust and look for, and it leads to design changes that Felix decides (Felix, 10 Dec). So do not spend a session on things the agents already found; fix those first, and spend the people's time on understanding.

## The method, in one paragraph

This is a **moderated think-aloud test** (Nielsen Norman Group: five users find most of the problems a design has). The participant gets realistic scenarios, not instructions ("Your aunt has her birthday…", never "Click Bestil"). They think aloud while Felix watches and notes, and he does not help. After each task they give one score (SEQ, 1–7). At the end they fill in SUS (10 questions) and answer a few follow-up questions. Felix sorts the problems into themes and rates each one on Nielsen's severity scale (0–4). The top problems get fixed, and the decision log records which finding caused which change.

## Who (screener)

3–5 people. The test only works if they are real potential customers, so ask before booking:

| Question | Keep if |
|---|---|
| Have you bought flowers in the last year (shop, online or supermarket)? | Yes |
| Have you bought anything online on your phone in the last 3 months? | Yes |
| Do you work with web design, UX or webshops? | No (they review instead of use) |
| Do you know Nikita or the project well? | No, or only slightly |
| Age | Mix: at least one under 35 and one over 55 |

Aim for at least one person who would order for a funeral or for someone else, and **one session on a laptop** (several decisions, DD-28 to DD-32 and DD-64, are tested only there). Friends of friends are fine; family and classmates are a last resort, and the report says so.

## Setup (15 min before the first session)

Two ways to run it. The local one shows the full flow including emails; the live one tests the real domain.

**A. Local build (preferred, the Roadmap's plan):** follow "Running on the phone" in the [owner interview guide](../2026-11-27-owner-interview-guide.md#running-on-the-phone): Docker, both apps, `FRONTEND_URL` set to the laptop's network address, `stripe listen`, one test order to check that the emails arrive in Mailpit.

**B. Live site:** https://nikita-florist-frontend.vercel.app/ on the participant's phone or a test phone. Stripe is in test mode, so the test card works and no money moves.

Either way:
- [ ] Test card ready on paper: `4242 4242 4242 4242`, 12/34, CVC 123.
- [ ] Fake recipient details on paper (in the script), so nobody types their own.
- [ ] Clear the cart and the browser history between participants (private tab).
- [ ] Print one [note sheet](note-sheet.md) per participant, plus the [script](script-da.md) for Felix.
- [ ] Optional: screen recording, **only** with the participant's consent (in the script).
- [ ] Timer (phone stopwatch).

## Running order (about 35–40 min a person)

| Min | Part | Where |
|---|---|---|
| 0–3 | Welcome, consent, warm-up questions | [script](script-da.md) part 1 |
| 3–4 | 5-second test of the front page | part 2 |
| 4–28 | Tasks T1–T7 (T1–T3 are core; skip T6–T7 if time is short) | part 3 |
| 28–33 | SUS form | part 4 |
| 33–38 | Follow-up questions, thanks | part 5 |
| after | 10 min: clean up the notes while they are fresh | [note sheet](note-sheet.md) |

## After the sessions

1. Fill in [synthesis.md](synthesis.md): task table, SUS scores, problems with severity, which decision tests passed.
2. Fix severity 3–4 problems first (on a `fix/…` branch, as always).
3. Freeze the design version before the fixes (CLAUDE.md "Versions are kept"), and write the changelog that names the finding behind each change.
4. Write a process note in `docs/process/`.

## Files

- [script-da.md](script-da.md): Felix's script in Danish, including consent, tasks, SEQ and the follow-up questions
- [sus-da.md](sus-da.md): the SUS form in Danish, with scoring
- [note-sheet.md](note-sheet.md): one sheet per participant
- [synthesis.md](synthesis.md): template for the results
