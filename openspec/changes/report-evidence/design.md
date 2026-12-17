# Design: report-evidence

## Context

See proposal.md for the red-team findings and how each was checked. The constraints:

- Hand-in is 20 Dec (moved to 18 Dec; Felix, 18 Dec). Today is 16 Dec. Felix can run one test session, on 17 or 18 Dec (decided 16 Dec). 18 and 19 Dec are for writing.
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
- More than one participant, a second round, or any rate. One person can show that a problem exists, not how often it happens.
- Buyer-side research (Felix, 16 Dec: out of scope). It becomes a named limitation.
- Rewriting the stories Felix has already edited, beyond what the spec requires.

## Decisions

### 1. One 20-minute session, each task tied to a story

| Task | Story and criterion it tests |
|---|---|
| T1: find this month's bouquet and its price | 3 Discover: occasions and price tiers make sense to a buyer |
| T2: order a birthday bouquet for delivery in 4300, with a card, and pay with the test card | 5.1: is "Gentag e-mail" typed, pasted or filled by the browser? Time on the form |
| T3: after choosing Lille, "what will you receive?" | 6.1: the size read from the photo and its line (DD-67, DD-75) |
| Laptop, same person, if a laptop is at hand: reach "Læg i kurven" | 5.2: does the person scroll back to the photo? (DD-64, DD-69) |
| Closing question: would you trust the shop with your card, and why? | 5.3: trust from the shop's real details, the fee shown early and Stripe's page (P8) |

**SUS dropped (16 Dec, draft v4).** It was in the first version of this table, read against the average of 68 for one person. A critique of draft v3 pointed out that a score from one person looks precise and means nothing about anyone else, so it invites exactly the over-reading the report warns against. The session is now reported as a qualitative walkthrough of T1 to T3 and the trust question. The SUS form stays in the folder, unused.

The script and note sheet are in `docs/research/2026-12-16-usability-test/`. The participant keeps their saved email addresses, because autofill is part of what T2 tests. Rejected: the full 40-minute kit (too long, and most of it tests things the report does not argue); separate phone and laptop participants (Felix can do one test).

### 2. Run it on the live preview, on the participant's own phone

Rejected: the local build with emails (setup on the laptop's network takes time and can fail in someone's kitchen). Cost: the confirmation email is not observed; the test only records whether the address was right.

### 3. One participant from outside the project, described without a name

Use the kit's screener. If it has to be family or a classmate, the report says so. The report describes the person by age band, phone and whether they have bought flowers online, never by name.

### 4. No buyer-side check; the limit is named instead

Felix ruled the buyer check out of scope on 16 Dec. Chapter 9 names client-proxy bias: everything known about buyers came from Nikita, three competitor shops (`ref/competitor/`) and Baymard. The conclusion lists buyer evidence among the things more time would have bought.

### 5. The two-sided problem statement, carried by the kitchen analogy (Felix, 16 Dec)

The kitchen analogy stays because it is how Felix thought about the problem ("it's what came naturally to me"). It already explains the slips in chapter 4. It now carries both sides: the ticket is for the kitchen (Nikita, less time per order), and the menu is for the guest (the buyer, clarity and trust on a phone). Draft wording for Felix to adjust: *Hvordan designer man en webshop, der tager mindre af en lille blomsterbinders tid end de opkald, den erstatter, og samtidig giver en kunde på mobilen nok tillid og klarhed til at gennemføre en bestilling?*

### 5b. The desktop story as a lesson (Felix, 16 Dec)

The story keeps its four changes of mind and gets a different ending. Mobile first was right, but "it is responsive" was not a desktop design: the phone layout scaled up broke the flow on a laptop (the photo taller than the screen, "Læg i kurven" below the edge). The lesson is that mobile first still means designing the desktop on purpose. The AI passage says what I asked for and that the request had no criterion, so the tool filled the gap with a guess.

### 6. Three states, written the same way in every story

Each story closes with one short paragraph: the criterion, what was done to check it, and the state (bekræftet, afkræftet, risiko før lancering). For a risk: the check after launch, when, and the action if it fails. Pre-launch risks expected: the printer's minutes per day (DD-16), returned confirmation emails (DD-25 after launch), and the monitoring rehearsal (monitoring-alerts).

### 7. The printer case with the figures we have (updated 16 Dec; break-even from draft v4)

**Draft v4 replaces the monthly estimate with a break-even.** The 300 orders a month below was a hypothetical figure, and a critique of v3 found the paragraph built on it implausible to a reader who does not know where it came from. The report now asks when the printer has paid for itself: about 2,200 kr. excluding moms, at an assumed 300 to 400 kr. an hour, is 5½ to 7½ hours of her time; at an assumed two minutes saved per order, that is 165 to 220 orders (2,200 / 400 × 60 / 2 = 165; 2,200 / 300 × 60 / 2 = 220). The hourly value and the minutes are labelled as assumptions; at one minute the order count doubles. The 300 figure is kept below as history and is not in the report.

Two of the inputs are now known:

- **Orders:** about 300 a month, a hypothetical figure from Felix (16 Dec), not counted from real orders. It does not include pickups or funeral orders, which often come in bulk. An order is not the same as a delivery: one order can hold several bouquets. The report labels the figure as an estimate.
- **Printer:** the Star mC-Print3 with CloudPRNT costs 2,129 kr. (MCP30) to 2,235 kr. (MCP31CI) excluding moms at Delfi, a Danish POS supplier, so about 2,660 to 2,795 kr. with moms. Paper rolls come on top.

The third input, the minutes saved per order, is not measured. The report gives the formula and one labelled example, not a result: at one minute saved per order, 300 orders save 5 hours a month, so the printer pays for itself within the first month or two at almost any hourly value above 300 kr. If the saving is smaller, the payback is longer; the owner walkthrough after launch measures it (DD-16's criterion).

### 8. The writing rule

Felix's edit is the base. Before each hand-over of text: a search for "—" and " – " must find nothing, and the pstack `unslop` rules are applied (no filler, no AI vocabulary, sentence case headings, no bold label restating its line). The character count uses the script from the report-structure note.

## Risks / Trade-offs

- [The one session falls through] → the report keeps 7.1 as a stated limitation, the stories end as pre-launch risks, and the test plan is in the hand-over. The red team's main point then still lands.
- [A hypothesis fails] → that is a result. The story says so, and the decision log gets the finding. Felix decides whether the design changes before hand-in or after.
- [One participant proves little] → the report says exactly what one person did, claims no rate, and uses the result to confirm, refute or keep open one hypothesis per story. The conclusion names more participants as the first use of more time.
- [Adding chapters breaks the 24,000 limit] → the foundations chapter replaces the 2.2 method steps that repeat v1, and the Develop opening paragraph goes.

## Migration Plan

None. Docs and research only. Draft v1 and v2 stay in `docs/report/`; v3 is a new file.

## Open Questions

- The exact printer model, once Nikita or Felix chooses it. The price range above covers both current models.
