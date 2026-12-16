# Usability test results (template, fill in after the sessions)

**For:** the report and the decision log. Fill in on the day of the test; do not tidy away surprises.
**Status:** not run yet.

## Sessions

| P | Date | Device | Local/live | Age group | Bought online before |
|---|---|---|---|---|---|
| P1 | | | | | |
| P2 | | | | | |
| P3 | | | | | |

Who the participants were, honestly: (friends of friends? classmates? anything that biases the result)

## Task results

Outcome per person (S / SD / F), time, and SEQ. Median SEQ under 5 means the task felt hard.

| Task | P1 | P2 | P3 | P4 | P5 | Done | Median time | Median SEQ |
|---|---|---|---|---|---|---|---|---|
| T1 Månedens buket | | | | | | /  | | |
| T2 Gift, delivered, paid | | | | | | /  | | |
| T3 Pickup | | | | | | /  | | |
| T4 Tak | | | | | | /  | | |
| T5 Thursday next week | | | | | | /  | | |
| T6 Money back | | | | | | /  | | |
| T7 Phone and hours | | | | | | /  | | |

**SUS:** P1 __ · P2 __ · P3 __ · P4 __ · P5 __ · **mean __** (68 = average)

**Success measure (from the [README](README.md)):** core tasks T1–T3 done without help by 4 of 5 (or 3 of 3) with SEQ ≥ 5: met / not met. SUS ≥ 68: met / not met.

## Problems, by severity

Nielsen's scale: **4** catastrophe, fix before launch · **3** major, high priority · **2** minor, low priority · **1** cosmetic · **0** not a usability problem. Severity weighs how often it happened, how hard it was to get past, and whether it comes back every time.

| # | Problem | Seen by (P…) | Task, screen | Evidence (quote, time) | Severity | Fix | Decision affected |
|---|---|---|---|---|---|---|---|
| U1 | | | | | | | DD-… |

Also seen by the agent walkthroughs ([2026-12-10-agent-walkthroughs](../2026-12-10-agent-walkthroughs/)): mark which problems both found. A problem both found is strong evidence; one only the agents found needs a person to confirm it.

## Decision tests

Each decision in the log has a "Test:" line. Record the result here and copy it into [the decision log](../../design-decisions.md) under that entry.

| Decision | The test | Result |
|---|---|---|
| DD-04 | Find this month's bouquet and its price | |
| DD-05 | Expected size (P6); trust (P8) | |
| DD-07 | Icons recognised | |
| DD-09 | Name readable in the navbar | |
| DD-13 | Tak found through "Se alle" | |
| DD-14 | Delivery price to 4300: time, where they looked first | |
| DD-18 | Pickup: can they say when to come | |
| DD-19 | Is "i løbet af dagen" enough | |
| DD-22, DD-37 | First impression: recommendation, occasions, shop named separately | |
| DD-24 | First thing noticed on the occasion page | |
| DD-25 | Time on the checkout form; pasting into the repeat field | |
| DD-26 | Nobody waits for a photo that is not coming | |
| DD-27 | Basket reached from the bottom of a long page | |
| DD-28 to DD-32, DD-64, DD-69 | Laptop session | |
| DD-33 | Expected way to pay (asked before checkout) | |
| DD-34, DD-59 | Where the shop is, when it is open, how to call | |
| DD-39 | Gift and "to yourself": misses | |
| DD-40 | Card link found; town name finds the place | |
| DD-56 | Hero read as a different bouquet from Månedens buket | |
| DD-57, DD-58, DD-63 | Money back within a minute; closed answers opened | |
| DD-62 | Thursday next week in the calendar | |

## What we change

The top problems (severity 3–4 first), the fix, the branch, and the design version they go into. Freeze the version before the fixes.

## What surprised us

## Limits

Few participants; recruited how; local or live; anything that made the test unlike real use (test card, fake recipient, Felix in the room).
