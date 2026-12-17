# One-person usability test (planned for 17 or 18 Dec 2026)

**Status:** ready, not run. **17 Dec (Felix):** three participants instead of one. The scripts below are unchanged; [cheatsheet-da.md](cheatsheet-da.md) and [cheatsheet-en.md](cheatsheet-en.md) (with printable PDFs) put the session and a fill-in grid for all three on two pages. The section "Why one person" is kept as it was decided on 16 Dec. **17 Dec, version 2 (Felix):** the v1 tasks checked things he can check himself (autofill, the fold, the size line), so they moved to a self-check list, and the session now asks only what other people alone can show, on the screen: a five-second first impression, a purchase for their own occasion (how they choose, where they hesitate, what they check before paying), finding the size, and finding the delivery day. Use [cheatsheet-v2-da.md](cheatsheet-v2-da.md) / [cheatsheet-v2-en.md](cheatsheet-v2-en.md) and their PDFs; v1 and the scripts are kept. ~~The site does not say what happens when the recipient is not home~~: wrong, corrected the same day. Checkout has "Hvis ingen er hjemme" with three choices (at the door, a neighbour, call me); my search used "ikke hjemme" and missed it. The buyer meets it in task 2, so it is seen there. **Change:** [report-evidence](../../../openspec/changes/report-evidence/proposal.md).

## Result (17 Dec)

Run with two family members (57 and 20) on the local build. The analysis is in [synthesis.md](synthesis.md), with anonymised transcripts ([P1](transcript-p1-57.md), [P2](transcript-p2-20.md)). The recordings (`57.mp4`, `20.mp4`) stay on Felix's machine and are ignored by git: they show names and email addresses.

## Why one person

The full kit ([2026-12-10](../2026-12-10-usability-test/README.md)) asks for 3 to 5 people at 35 to 40 minutes each. Felix can run one session before the 20 Dec hand-in (decided 16 Dec). One person cannot show how common a problem is. One person can show that a problem exists, and can confirm or refute a hypothesis for that person. The report says this, and its conclusion names more participants as the first thing more time would have bought.

## What it tests

Each task is tied to one story in the report, so the result changes that story's ending.

| Task | Story in the report | Hypothesis that the session can refute |
|---|---|---|
| T1 Månedens buket | 3, Discover | A buyer finds this month's bouquet and its price without help |
| T2 Gift with delivery | 5.1, the email checked three times (DD-25) | "Gentag e-mail" makes the buyer type the address a second time. If the browser fills it, or they paste, the field catches nothing |
| T3 What will you receive? | 6.1, the photos show the size (DD-67, DD-75) | After choosing Lille, the buyer reads the photo line and does not think the photo shows Lille |
| Laptop part | 5.2, the computer layout (DD-64, DD-69) | On a laptop, the buyer reaches "Læg i kurven" without scrolling back to the photo |
| Closing question on trust | 5.3, what the buyer must be able to trust (P8) | The buyer would trust the shop with their card, and can say why (address, CVR, the fee shown early, Stripe's page) |

The session is a qualitative walkthrough, not a measurement. No SUS score from 16 Dec (report draft v4): a score from one person looks precise but says nothing about anyone else, so it is not collected. Every finding is reported as what this person did.

## Files

- [script-en.md](script-en.md): the session, 20 minutes. [script-da.md](script-da.md) is the same in Danish.
- [sus-en.md](sus-en.md): the SUS form in English, kept but not used from 16 Dec.
- [note-sheet.md](note-sheet.md): one sheet, printed.
- `synthesis.md`: written from the note sheet after the session.

## Who

Someone who has bought flowers in the last year and shops on their phone, who does not work with web design and does not know the project well. If it has to be family or a classmate, the report says so.
