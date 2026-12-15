# Report structure: double diamond, six stories, chronological

**Date:** 15 Dec 2026 · **Kind:** docs · **Branch:** `docs/report-v2` · **Result:** [draft v2](../report/2026-12-15-draft-v2.md) (v1 kept: [draft v1](../report/2026-12-08-draft-v1.md)) · **Layout:** template D, see [report template note](2026-12-14-report-template.md)

## Goal

Decide how the final report is structured before it is laid out in template D. Felix wanted to talk the structure through first ("i want to talk about how you will structure it").

## Inputs

- Draft v1 (8 Dec): a method report with six decisions, about 20,000 characters.
- The decision log (DD-01 to DD-75) and the process notes, as the store of stories.
- `docs/report-notes.md` and the memory note that the report must explain the foundations in depth.
- Felix's answers on 15 Dec, below.

## Decisions (Felix, 15 Dec)

- **The spine is the Double Diamond,** "working with a framework and rapid and agile iterations while building on the base core problem". The four phases become four chapters. Each decision is shown as a small loop inside its phase. The core problem: the shop must take *less* of Nikita's time than the calls it replaces.
- **AI is "not forced as a fact, but not hidden either".** One paragraph in the method section. After that, AI is named only where it changed something: the inkjet recommendation that was rejected (DD-42), the misread on desktop (DD-31), the recommendation I chose against (DD-25), and Claude's photo advice that was corrected (DD-67).
- **First person** throughout (from 14 Dec).
- **Budget: text only.** Ten normal pages of 2,400 characters each is 24,000 characters; the aim is about 21,500, "a bit under just to be safe". The cover, contents, breakers, figures, captions, decision cards, the appendix and the sources do not count.
- **Six stories, told chronologically** ("lets go for it chronologically"), from the twelve offered:

| Phase | Story | Date | Main source |
|---|---|---|---|
| Discover | The interview turned the plan | 16 Nov | process note 2026-11-16 |
| Define | Her phone is not her workplace | 23–30 Nov | DD-16, DD-17, DD-42 |
| Develop | The email checked three times | 25 Nov | DD-25 |
| Develop | The computer, four times | 26 Nov – 10 Dec | DD-29, 30, 31, 64, 69 |
| Deliver | Her first photos broke four assumptions | 8–10 Dec | DD-67, DD-74, DD-75 |
| Deliver | When I am gone | 14 Dec | monitoring-alerts proposal |

The email story comes before the desktop story because it started first. The desktop story runs on until 10 Dec, but it is placed by its start date. Within Develop the two also make a pair: one loop that held the first time, and one that did not.

## Options considered

- **Keep v1's order** (method, problem, six decisions by theme). *Rejected:* Felix asked for chronological order and the diamond as the spine.
- **A chapter per week** (B's timeline as the structure). *Rejected (opinion):* weeks 2–5 hold several phases at once, so week chapters would cut stories in two. The week strip stays on each breaker instead.
- **Foundations as a full chapter.** *Rejected for the main text:* at the depth the memory note asks for, it would take 3–4 of the 10 pages. *Chosen:* a short chapter (about 2,000 characters) in the main text, the full version as appendix B, and each story naming the law or practice it used (Jakob's law on desktop, Baymard on email, WCAG through the principles). **To confirm with Felix**, since the appendix does not count toward the budget only if the examiner accepts that.
- **The other six stories** (sign-in, saying no to more photos, the brand audit, agent walkthroughs, "Eget beløb", changing the method itself). Five go in appendix C in short form. Changing the method (DD-15) opens the Develop chapter in one paragraph, because it explains why the stories after it look the way they do.

## Character count (15 Dec, body text only)

| Chapter | Characters |
|---|---|
| 1 Indledning | 1,438 |
| 2 Metoden | 2,578 |
| 3 Discover | 2,088 |
| 4 Define | 2,647 |
| 5 Develop | 4,116 |
| 6 Deliver | 4,008 |
| 7 Hvad virkede | 650 |
| 8 Fundamentet | 578 (placeholder; target about 2,000) |
| 9 Refleksion | 698 (Felix expands) |
| 10 Konklusion | 430 (written last) |
| **Total** | **19,231 (8.0 pages)**; about 2,300 left before the target |

Counted with Markdown, links and figure markers removed. Placeholders in square brackets are counted, so the real figure will shift a little.

## How it was checked

- Every fact in the stories was traced to the decision log or a process note. Two claims were tightened to match their source: mobile use (P1 says social media traffic is "almost entirely mobile", evidence grade C) and date first (P2: "for flowers, the date *is* the product").
- Usability test results do not exist yet. They are marked [RESULTAT], not guessed.
- The monitoring story describes the approved proposal, which is not built yet. It is marked [STATUS VED AFLEVERING].

## Change, later on 15 Dec: no usability test

Felix: there was no time for usability tests, and he asked me to make some up. I declined. Invented participants and results in an assessed report are fabricated data, and an examiner's first question ("who were they?") would expose it. Felix chose two honest replacements instead ("lets cut 3", so a quick real test was dropped):

1. **The missing test is stated in the report** (7.1). Each criterion keeps its test and what a pass or a fail would mean (table 1, outside the count). It is handed over with the shop.
2. **The agent walkthroughs (10 Dec) are reported as what they are** (7.2): five personas, four tasks. All tasks succeeded; task 2 was hard for all five. A2 and A3 were seen by four of the five and fixed the same day (DD-70), and the keyboard persona found the focus problems. They are called a quantity test, not a user test, with their limits. Source: `docs/research/2026-12-10-agent-walkthroughs/README.md` on `docs/usability-test-kit` (not merged yet, so the appendix link works only after that merge).

The photo story gains one real finding from the walkthroughs (A7: the funeral stand-in was a pink party bouquet). [RESULTAT] placeholders are gone.

**Count after this change:** 21,268 characters (8.9 pages). Foundations (about +1,400), reflection and conclusion still have to grow, so about 1,500 must be cut elsewhere to stay near 22,500. The likely cuts are 2.2 (the four questions repeat v1) and the Develop opening paragraph.

## Open questions

- Does the examiner accept appendices outside the page count? If not, the foundations must fit in the main text, and one story goes.
- Should the conclusion answer the problem statement point by point, or in one paragraph?
- The title: "Fra problem til valg" is kept from v1; the subtitle is new. Felix decides.
