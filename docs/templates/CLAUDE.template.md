# <Project name>

<!--
Template for a new project. Copy it to the root of the repository as CLAUDE.md,
fill in the <placeholders>, and delete any section that does not apply.
Lines marked (optional) only make sense for some kinds of project.
-->

<One or two sentences: what is being built, for whom, and the time frame.>

- Brief or case: <link>
- Plan and milestones: <link>
- Design principles and why we design the way we do: <link>
- Stack decisions, with the reason for every dependency: <link>

## How we work

AI writes most of the code and drafts. The owner of the project (<name>) owns every decision and every merge.

1. **Problem first.** Before exploring, proposing or building a feature or a key choice, write down three things: the problem (whose it is, what happens today, the evidence), how the conclusion was reached (the options, the rejected ones, the principle), and how success is measured (one observable sign, decided before the build, and when it is checked). Comparing option A with option B is not enough.
2. **Explore, then specify, then build.** A new feature starts with a conversation about the problem, then a short written spec (what it does, acceptance criteria, edge cases), then the build against that spec. Fixes and docs-only work skip the first two steps.
3. **Small vertical slices.** One feature per branch, working from end to end. No large generated dumps.
4. **Every diff is read.** Nothing merges that the owner cannot explain.
5. **Tests are the gate.** Money, rules and anything irreversible have automated tests. CI must be green to merge.
6. **Verify in the running app.** Work is done when it has been tried in the app on the screen sizes it is meant for, not when it compiles.
7. **Real content only.** Products, prices, quotes, reviews, photos and numbers come from the client or a source. AI may edit and structure text; it never invents any of them. Stand-ins are marked as stand-ins and listed so they can be replaced.
8. **Measured, not asserted.** Claims about performance, accessibility, SEO or security are backed by a tool result or a test, with a date.
9. **Dependencies are chosen, not collected.** Each new package needs a reason. Prefer the platform.
10. **Cite only what was read.** A claim attributed to a source (a study, a guideline, an article) is only used if the source was actually read and says it. If it cannot be checked, say so, or leave it out.

## Branches and git

- `<integration branch>` is the integration branch. Never commit work directly to it.
- **One branch per piece of work.** Before starting a feature, fix or change, create a branch off the latest integration branch: `feature/<slug>`, `fix/<slug>`, `docs/<slug>`.
- **Claude commits; the owner pushes.** Claude commits locally after every finished task, and never pushes, opens pull requests or merges unless the owner says so for that branch. When there is work worth pushing, Claude says so plainly, naming the branch and the commits waiting. Unpushed work does not count as saved.
- **Merge only finished work**: tests and checks pass, and it has been verified in the running app where that applies. The owner merges through a pull request once CI is green, then deletes the branch.
- At the start of a session, run `git status` and `git fetch`, and say so if anything is uncommitted, unpushed or behind the remote.
- Never run `git reset --hard`, force-push, or delete an unmerged branch without the owner's explicit go-ahead.
- `main` receives release merges only, each tagged (`v1.0`, `v1.1`, …).

## Secrets and hand-over

- Never print secrets or the contents of `.env` files, and never commit them.
- Everything is built under the owner's name. Whenever an account, key, secret or personal detail is added, add a row to `docs/handover.md` in the same commit.
- A new environment variable goes in the app's environment schema and `.env.example`, and gets a row in `docs/handover.md`.

## App (fill in per project)

<Architecture in a few lines: which part owns the database, which part only calls the API, where business rules live.>

| Command | Does |
|---|---|
| `<dev>` | <starts the app on …> |
| `<lint>` / `<typecheck>` / `<test>` / `<build>` | <…> |
| `<format>` | <…> |
| `<e2e>` | <…> |

Conventions worth keeping in most projects:

- When a framework version is newer than the model's training data, read its bundled docs before using an API, instead of relying on memory.
- Money is stored and calculated as whole minor units (øre, cents), never as floats.
- Integration tests run against a real database of the same kind as production, recreated on every run.
- CI runs the dependency audit, lint, format check, typecheck, tests and build on every push and pull request.

## Documentation

- **Process log.** Whenever something is designed or developed, write a short note in `docs/process/YYYY-MM-DD-<slug>.md` before the work counts as done: the goal, the inputs, the options considered (including the rejected ones and why), the decisions (each citing a principle or labelled *opinion*), how the result was checked, and open questions.
- **Record dead ends and changes of mind honestly.** Do not rewrite them afterwards to look planned.
- **Never delete documentation.** Make a new version instead (`draft-v2`, `v3`, …) and keep the old one.
- **Decision log.** Each significant choice gets an entry: what, why, principle or *opinion*, how strong the evidence is, the rejected options, and how it will be tested.
- **AI use is documented.** Note where AI was used and how its output was checked.

## Design (optional, for projects with a designed interface)

- **The owner decides design.** Key choices on a screen (content order, placement, layout, visual treatment) are the owner's. Claude never settles one alone; it proposes variants or follows a proven, cited pattern, and marks anything without a source as a proposal.
- **Build a supplied design exactly.** When the owner provides a design file, build it as drawn. Anything that looks off is raised, not changed.
- **Check every frame first.** Before building a screen, email or printout, list all the frames in the design file and look for one that already covers it, even when the task names none.
- **One type scale, by role.** Every text takes its size, font and weight from its role in the type scale (page heading, section heading, item name, body, meta). Never a one-off size to make something stand out, and a level under another is never larger or louder than it. If no role fits, ask.
- **Versions are kept.** Before each test round, freeze the design as a version with exports and a changelog saying what changed, why, and which finding caused it.
- **Tests have a purpose.** Three to five participants per round is the norm, but a test is run to answer a question, not for its own sake. Name the question before the round.

## Writing

- <Language of customer-facing copy>. Code, commits and internal docs are in English.
- No AI-typical style: no em dashes or en dashes used as dashes, no bold lead-in on every paragraph, no "not X, but Y" flourishes, no filler words such as "robust", "seamless", "leverage", "delve" or "crucial". Plain sentences, commas and full stops.
- Never invent results, quotes or data, and never present a guess as a finding.

## Skills and tools (optional)

- Third-party skills are never edited. Where a skill conflicts with this file, this file wins; list the overrides here.
- No skill is added without a reason. A candidate must fill a named gap that no rule or existing skill covers, have real usage evidence and a maintained, licensed repository, pass a read of its scripts and hooks, and beat working without it on a small trial judged against criteria written down beforehand. Adopted skills are pinned to a commit and used only for their named job.
