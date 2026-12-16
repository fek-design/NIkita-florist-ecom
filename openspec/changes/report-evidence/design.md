# Design: report-evidence

## Context

See proposal.md for the red-team findings and how each was checked. The constraints:

- Hand-in is 20 Dec. Today is 16 Dec. That leaves 17 and 18 Dec for tests and the buyer check, and 18 and 19 Dec for writing.
- The test kit exists (`docs/research/2026-12-10-usability-test/`): script, note sheet, SUS form and a screener. A full session runs 35 to 40 minutes, too long for people recruited at a day's notice.
- The live preview (`https://nikita-florist-frontend.vercel.app/`) runs Stripe in test mode, so a participant can pay with the test card and no money moves.
- Felix has edited draft v2 outside git. His edit is the base for v3.
- Process note: [2026-12-16-report-evidence](../../../docs/process/2026-12-16-report-evidence.md).

## Goals / Non-Goals

**Goals:**

- Each of the six stories ends in a state the evidence supports (spec `project-report`).
- The test is short enough to recruit for in one day, and every task answers one story.

**Non-Goals:**

- Fixing the product findings B (autofill) and C (stopped schedule) inside this change. They get their own `fix/` branches once Felix decides.
- A second test round, or a quantitative study. Three to five people find problems; they do not measure rates.
- Rewriting the stories Felix has already edited, beyond what the spec requires.

## Decisions

### 1. A 20-minute session, each task tied to a story

| Task (from the kit, shortened) | Story and criterion it tests |
|---|---|
| T1: find this month's bouquet and its price | 3 Discover: occasions and price tiers make sense to a buyer |
| T2: order a birthday bouquet for delivery in 4300, with a card, and pay with the test card | 5.1: is "Gentag e-mail" typed, pasted or filled by the browser? Time on the form |
| T3: after choosing Lille, "what will you receive?" | 6.1: the size read from the photo and the caption (DD-67, DD-75) |
| T4 (laptop session only): choose a bouquet and reach "Læg i kurven" | 5.2: does the person scroll back to the photo? (DD-64) |
| SUS, 10 questions | Overall usability, compared with the average of 68 |

The 5-second test, T5 to T7 and most follow-up questions are cut. Rejected: the full 40-minute kit (too long to recruit for by tomorrow); a remote unmoderated test (no time to set up, and the email observation needs someone watching).

### 2. Run it on the live preview, on the participant's own phone

Rejected: the local build with emails (setup on the laptop's network takes time and can fail in someone's kitchen). Cost: the confirmation email is not observed; the test only records whether the address was right.

### 3. Recruit outside the project, and say who they were

Use the kit's screener. Friends of friends first. Family or classmates only if nobody else is free, and the report says so. Three is the minimum; five if they can be found.

### 4. Count what buyers ask, from Nikita's own messages

With her permission, read her last 30 order conversations on Facebook and Instagram, on her phone, together with her. Tally the topics (price, date, delivery, size, photo, payment, other) on paper. Copy no names, no text and no screenshots. This is the cheapest real buyer evidence and has no recruiting. Rejected: a buyer survey (no time to reach people); interviewing buyers (they are her customers, and contacting them needs her consent per person).

### 5. The two-sided problem statement (proposal for Felix)

Proposed wording: *Hvordan designer man en webshop, der tager mindre af en lille blomsterbinders tid end de opkald, den erstatter, og samtidig giver en kunde på mobilen nok tillid og klarhed til at gennemføre en bestilling?* The kitchen analogy from chapter 4 sets up both sides: the ticket for the kitchen (Nikita) and the clear menu for the guest (the buyer). Felix decides the wording and whether to use the analogy.

### 6. Three states, written the same way in every story

Each story closes with one short paragraph: the criterion, what was done to check it, and the state (bekræftet, afkræftet, risiko før lancering). For a risk: the check after launch, when, and the action if it fails. Pre-launch risks expected: the printer's minutes per day (DD-16), returned confirmation emails (DD-25 after launch), and the monitoring rehearsal (monitoring-alerts).

### 7. The printer case with the figures we have

The report gives the calculation even if a figure is missing: the printer's price divided by the minutes saved per order times the orders per month. If Nikita gives the order count and the printer is priced (Star model, Danish retailer), the result is stated. If not, the formula and the missing inputs are stated, labelled as a limitation. No figure is guessed.

### 8. The writing rule

Felix's edit is the base. Before each hand-over of text: a search for "—" and " – " must find nothing, and the pstack `unslop` rules are applied (no filler, no AI vocabulary, sentence case headings, no bold label restating its line). The character count uses the script from the report-structure note.

## Risks / Trade-offs

- [Nobody can be recruited by 18 Dec] → the report keeps 7.1 as a stated limitation, the stories end as pre-launch risks, and the test plan is in the hand-over. The red team's main point still lands, so this is the worst outcome, not an acceptable one.
- [A hypothesis fails] → that is a result. The story says so, and the decision log gets the finding. Felix decides whether the design changes before hand-in or after.
- [Three participants say little about rates] → findings are reported as counts ("2 af 3"), never as percentages.
- [Nikita says no to the message check] → client-proxy bias goes into chapter 9 as a limitation.
- [Adding chapters breaks the 24,000 limit] → the foundations chapter replaces the 2.2 method steps that repeat v1, and the Develop opening paragraph goes.

## Migration Plan

None. Docs and research only. Draft v1 and v2 stay in `docs/report/`; v3 is a new file.

## Open Questions

- The exact printer model and its Danish price, once Nikita or Felix chooses it. This changes one sentence in chapter 4, not the plan.
