# Note to my future self: writing the report

Felix, 2 Dec 2026.

**The report must be inclusive and in depth about the things that feel obvious once you are inside the project.** After six weeks, a branch per piece of work, a decision log or "the date comes first" feel like common sense. To an examiner or the next student they are not. Explain the foundations, why they exist, and how this project used them; do not assume the reader knows them.

Write each one as: **what it is → why it exists (the problem it solves) → how this project applied it → where it changed a decision (with a link to the log).**

## Foundations to explain

### How the work was run

- **Git workflow.** What a commit, a branch, a remote, a pull request and a merge are; why one branch per piece of work (`feature/…`, `fix/…`, `docs/…`) off an integration branch (`DevEnv`); why `main` only gets tagged releases (`v0.1`, `v1.0`); why the person who reviews also pushes and merges (Felix), not the one who writes (Claude); why never force-push or `reset --hard` shared history. Sources: `CLAUDE.md` "Branches", [playbook.md](playbook.md).
- **Continuous integration.** What CI checks on every push (audit, lint, format, typecheck, tests, build) and why "green before merge" protects the shop.
- **Spec-driven change (OpenSpec).** Explore → propose → apply → archive; why a feature starts by exploring the problem with the person who decides, not with code. The `owner-back-office` change is a full example.
- **Tests that can fail.** Why a new test is first run against the old code (it must fail), e.g. the capacity rule on 1 and 2 Dec.
- **Documentation as it happens.** Process notes, the decision log, versions of the design that are kept, dead ends not rewritten. Why: the project is judged on reasons, and memory rewrites reasons.
- **Hand-over.** Every account, key and secret in one sheet in the same commit; why secrets never go into chat or code.

### How the design was decided

- **The principles P1–P12** in [Design-Rationale.md](../ref/Design-Rationale.md), each with its evidence and evidence grade (A–D): what an evidence grade is and why an opinion is labelled as one.
- **The laws and heuristics behind the screens**, explained from scratch with an example from the shop each:
  - Nielsen's ten usability heuristics (e.g. "recognition rather than recall": every value labelled, DD-49).
  - Fitts's law (44 px targets, the tab bar at the bottom within thumb reach).
  - Hick's law (few choices per step: three sizes, the till's buttons).
  - Jakob's law (people expect shops to work like the shops they know: the competitor analysis, Polaris).
  - Gestalt proximity and common region (the "På forsiden nu" panel, a day's orders under its heading).
  - Visual hierarchy and the type scale by role (DD-50: a child never outranks its section).
  - WCAG 2.1 AA (contrast, labels, alt text, never colour alone: P9).
- **Proven patterns over invention.** What Baymard's checkout research, Nielsen Norman Group and Shopify Polaris are, and why the rule was "follow a proven pattern or mark it as a proposal".
- **Who decides.** Variants and Felix's choice up to 23 Nov; one hi-fi set and usability tests after; proposals marked until approved.
- **Testing with people.** Think-aloud usability tests (why 3–5 people find most problems), the owner walkthrough, and the live-site test (one real person, one agentic run).

### How the shop was built

- **Frontend and backend apart**, and why the browser never talks to the database.
- **Money in whole øre**, never decimals.
- **Security basics** in plain words: sessions and cookies, passkeys, rate limits and the device cookie (DD-48, OWASP), why the back office is not at `/admin`, why uploads are checked by their bytes.
- **Capacity under a lock**, so two customers cannot take the last place.
- **Caching** and why a change in the back office has to clear it.
