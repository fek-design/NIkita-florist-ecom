# Proposal: report-evidence

## Why

A red-team review of report draft v2 (16 Dec) found that the report argues for decisions made from written success criteria, then delivers none of the evidence. No person has tested the shop. By the report's own rule in section 2.2, a choice nothing could prove wrong is an opinion, so the six stories stay opinions. Felix agrees: "sure i made the logical choices but where is the realworld evidence to back them up?" The hand-in is 18 Dec, so there is time for one real test round but no time for more.

Each red-team point was checked against the repository before it went into this proposal (pstack `interrogate`: only findings with proof survive). The result:

| # | Red-team point | Verdict | Proof |
|---|---|---|---|
| 1 | No test with people | Holds | No test notes in `docs/research/2026-12-10-usability-test/`; Felix, 16 Dec |
| 2 | The problem statement covers only Nikita | Holds | Draft v2, chapter 1: the buyer is not in the statement; v1 had both users |
| 3 | The criteria are never met by results (Popper) | Holds | Draft v2, 5.1, 5.2, 6.1 end in untested criteria |
| 4 | Foundations sit in an appendix the examiner may not read | Holds | Draft v2, chapter 8 is a 578-character placeholder |
| 5 | Discover uses only Nikita's view of her buyers | Holds | Buyer evidence is the competitor analysis of three shops (`ref/competitor/`) and Baymard; no buyer was asked and her messages were not read |
| A | "The shop lives without me" vs. "I make the cutouts" | Partly | She can upload her own photos without cutouts (DD-45), so the shop works without Felix. The uniform look on gradient F depends on him |
| B | The repeat-email field catches nothing when the browser fills it | Holds, in code | `checkout-form.tsx`: "Gentag e-mail" has `autoComplete="email"`, so autofill writes the same address twice. A phone number is already required (8 digits) |
| C | Monitoring runs on a schedule that GitHub pauses | Holds, partly answered | The repo is public, so the 60-day pause applies. The monitoring design already says a stopped schedule shows only as a notice in the back office, not as an email |
| D1 | No business case for the printer | Holds, figures missing | The repo has no printer price and no order count per month; the interview gives about 5 deliveries a day as a limit, not as a demand |
| D2 | Danish law on withdrawal is missing | Holds for the report only | The shop's terms already cite forbrugeraftaleloven § 18, stk. 2, nr. 4 and nr. 3; the report never says so |
| E1 | "Mængdetest" is the wrong word | Holds | The agent runs are synthetic persona walkthroughs, not a quantitative test |
| E2 | The desktop story blames a misunderstanding with Claude | Holds, Felix decides the wording | Draft v2, 5.2 |

## What Changes

- **One test with one person before hand-in** (Felix, 16 Dec: "i can do 1 test"). 20 minutes on their own phone, plus 3 minutes on a laptop if one is at hand, with a shortened kit in `docs/research/2026-12-16-usability-test/`. Each task can confirm or refute one story: the repeat-email field, the size from the photos, the computer layout, and finding this month's bouquet. The result replaces section 7.1's apology, including a hypothesis that fails. One person shows that a problem exists, not how common it is, and the report says so.
- **No buyer-side check** (Felix, 16 Dec: out of scope). Chapter 9 names client-proxy bias as a limitation: everything known about the buyers came from Nikita, three competitor shops and Baymard.
- **A two-sided problem statement, carried by the kitchen analogy** (Felix, 16 Dec: "it's what came naturally to me"). The core problem gets two constraints that pull against each other: less of Nikita's time per order, and a mobile buyer who trusts the shop and completes the order. The ticket for the kitchen and the clear menu for the guest, as chapter 4 already has it.
- **Each story ends in one of three states:** confirmed by a test, refuted by a test and changed, or an untestable pre-launch risk with a named post-launch check and what happens if it fails.
- **Foundations move into the main text.** Chapter 8 becomes about 3,500 characters on the stack, the data model, money in whole øre, Stripe, the law (withdrawal, GDPR), WCAG and the heuristics. The appendix keeps only tables and logs.
- **The report names what the red team found in the product,** and the fixes that followed, as part of the method working: the autofill flaw (B) and the stopped-schedule blind spot (C).
- **Corrections:** "mængdetest" becomes "syntetisk persona-gennemgang"; the photo story says which part depends on me and which does not.
- **The desktop story becomes a lesson, not a mix-up** (Felix, 16 Dec). Mobile first does not mean the desktop can be left to "responsive": scaling the phone layout up broke the flow on a laptop (the photo taller than the screen, "Læg i kurven" below the edge). I had to accept that I could not skip designing for desktop. The AI passage states the instruction I gave without a criterion.
- **The conclusion names what more time would have bought:** more test participants, a test before building rather than after, and buyer evidence from real conversations.
- **Writing rule:** no em dashes, no AI-typical formatting or phrasing (Felix, 16 Dec). Felix's own edit of draft v2 is the base text, not v2 in git.

## Capabilities

### New Capabilities

- `project-report`: what the final report must contain and how it handles evidence: the problem statement, the state of each story, the foundations, limitations, the page budget and the writing rules.

### Modified Capabilities

- `design-process`: a test with at least one person is held before the report is handed in, and its findings decide each story's state.

## Impact

- `docs/report/`: a new draft v3 from Felix's edit. v1 and v2 are kept.
- `docs/research/2026-12-16-usability-test/` (new): notes and synthesis (no SUS from 16 Dec, draft v4). The kit stays where it is.

- Two product questions are raised but not fixed here; each becomes its own `fix/` branch if Felix agrees: the repeat-email field's autofill (B, `frontend/src/components/checkout-form.tsx`), and an emailed warning when the schedule stops (C, the `monitoring-alerts` change).
- Figma: the set is frozen as a version before the test round (design-process requirement "Versions are kept between tests").
- People: one test participant (consent on the note sheet); Nikita for two figures for the printer case (printer price, orders per month).
