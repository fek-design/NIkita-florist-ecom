# Florist e-commerce

API-driven full-stack webshop for a local Danish florist that today sells only through social media. 6-week project, 10 Nov – 20 Dec 2026.

- Case: [ref/Case Synopsis - Felix.md](ref/Case%20Synopsis%20-%20Felix.md)
- Plan and working rules: [ref/Roadmap.md](ref/Roadmap.md)
- Why we design the way we do: [ref/Design-Rationale.md](ref/Design-Rationale.md)
- Changes are planned in OpenSpec (`openspec/`). **Never start a new feature without `/opsx:explore` first** (Felix, 25 Nov): explore the problem with Felix, then `/opsx:propose`, then build. Fixes and docs-only work are exempt.

## Branches

- `DevEnv` is the integration branch. Never commit work directly to it.
- **One branch per piece of work.** Before starting a feature, fix or OpenSpec change, create a branch off the latest `DevEnv`, named after the work: `feature/<slug>`, `fix/<slug>`, `docs/<slug>` (for example `feature/brand-identity`, `feature/cart`). For an OpenSpec change, use the change name as the slug.
- **Felix pushes; Claude does not.** Claude commits locally after every finished task, and never runs `git push`, opens pull requests or merges into `DevEnv`. When there is something worth pushing (a finished task group, before a session ends, or when CI results are needed), Claude says so plainly, naming the branch and the commits waiting. Unpushed work does not count as saved, so Claude reminds Felix rather than letting commits pile up.
- **Merge into `DevEnv` only when the work is finished and working**: tests and checks pass, and it has been verified in the running app where that applies. Felix merges through a pull request into `DevEnv` once CI is green, then deletes the feature branch locally and on the remote.
- **Hand-over:** everything is built under Felix's name. Whenever an account, key, secret or personal detail is added, add a row to [docs/handover.md](docs/handover.md) in the same commit.
- At the start of a session, run `git status` and `git fetch`, and say so if anything is uncommitted, unpushed or behind the remote.
- Never use `git reset --hard`, force-push or delete an unmerged branch without Felix's explicit go-ahead.
- `main` receives release merges only, each from `DevEnv` and tagged (`v1.0`, `v1.1`, …). Never commit to `main` directly. The first release is `v1.0` at the hand-over; nothing goes to `main` before it (Felix, 4 Dec).

## App

Two npm workspaces. The frontend never touches the database; everything goes through the backend API. Stack decisions and the reason for every dependency: [docs/decisions.md](docs/decisions.md).

- `frontend/`: Next.js 16 (App Router, TypeScript). This Next.js version differs from older training data: read the guide in `node_modules/next/dist/docs/` before using an API (see `frontend/AGENTS.md`). Server code calls the backend through `src/lib/backend.ts`; browser code calls `/api/*`, which is rewritten to the backend.
- `backend/`: Fastify API (TypeScript, ES modules, so relative imports end in `.js`). Owns the database (Drizzle, migrations in `backend/drizzle/`), business rules, payment and email. Routes are built in `src/build-app.ts` and tested with `app.inject()`.

First run:
```
npm ci
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env.local     # then fill in JOB_SECRET (openssl rand -hex 32)
docker compose up -d                           # Postgres on :5432, Mailpit on :1025 / http://localhost:8025/
npm run db:migrate -w backend
npm run db:seed -w backend                     # placeholder catalogue; safe to run again
```

| Command (from the root) | Does |
|---|---|
| `npm run dev` / `npm run dev -w backend` | Frontend on http://localhost:3000/ / backend on http://localhost:4000/ |
| `npm run lint` / `npm run typecheck` / `npm test` / `npm run build` | Runs in both workspaces |
| `npm run format` / `npm run format:check` | Prettier for the whole repository |
| `npm run test:e2e` | Playwright on a phone viewport; starts both apps itself, or reuses the dev servers on 3000 and 4000. Needs Docker and the seeded database; the payment tests skip without Stripe test keys in `backend/.env.local`, and the back-office sign-in test without `E2E_OWNER_EMAIL` and `E2E_OWNER_PASSWORD` (the local owner) |
| `npm run db:generate -w backend` / `npm run db:migrate -w backend` | Create / apply SQL migrations |
| `npm run db:seed -w backend` | Insert the placeholder catalogue (never overwrites or duplicates) |

CI (`.github/workflows/ci.yml`) runs the dependency audit, lint, format check, typecheck, unit and integration tests, and build on every push and pull request. Backend integration tests use a real Postgres: they recreate `florist_test` in the Docker container on every run (CI uses a Postgres service), so `docker compose up -d` must be running before `npm test`. The catalogue's rules and routes are described in `openspec/specs/catalog/` once the change is archived. Money is always whole øre (`backend/src/lib/money.ts`). A new environment variable goes in that app's `src/env.ts` and `.env.example`, and gets a row in [docs/handover.md](docs/handover.md).

## Process log (required)

Whenever something is designed or developed, at any stage from sketch to MVP, write a process note in `docs/process/` before the work counts as done. Felix wants to see how the work was thought through, not only the result.

- One file per piece of work: `docs/process/YYYY-MM-DD-<slug>.md`
- Contents: the goal; the inputs used; the options considered, including the ones rejected and why; the decisions, each citing a principle in `ref/Design-Rationale.md` or labelled *opinion*; how the result was checked; open questions
- Link the related OpenSpec change, and link the note from the change's design.md
- Record dead ends and changes of mind honestly. Don't rewrite them afterwards to look planned

## Design decisions are Felix's (required)

This is a design-oriented education: the project is judged on why every screen looks and works the way it does, and Felix must be able to argue each choice.

- **Felix decides.** Key design choices on a screen (content order, placement, layout, visual treatment) are Felix's, and Claude never settles one alone. Up to 23 Nov this meant 2–3 variants per choice (the front page and footer were made that way).
- **One hi-fi set, then tests (from 23 Nov, Felix).** The remaining screens, front page to checkout and the back office, are made as one hi-fi set in Figma, in Felix's design language. Claude invents no new patterns: every element follows a proven pattern (Baymard, Nielsen Norman Group, Shopify Polaris for the back office) or Felix's competitor analysis (`ref/competitor/`), and cites it. Anything without such a source is marked on the screen as a proposal for Felix. Felix reviews the set; after that it is improved through usability tests on the live page. Variants are built only when Felix asks, or when a test leaves two answers.
- **Versions are kept.** Before each test round the set is frozen as a version (v1, v2, …): a Figma page with that name, PNG exports in `docs/design/versions/vN/`, and a changelog saying what changed, why, and which test finding caused it.
- **Decision log.** Each choice gets an entry in [docs/design-decisions.md](docs/design-decisions.md) in the format of `ref/Design-Rationale.md` section 5: what, why, principle (P1–P12) or *opinion*, evidence grade, rejected variants, and how it will be tested.
- **Shown, not only told.** Each finished screen gets an annotated screenshot (numbered markers, each saying why that element is there, in that place, looking that way), and the rejected variants are kept as images beside it, under `docs/design/`.
- Small details that follow directly from the brand guide or an already logged decision do not need variants; say which rule they follow.
- **When Felix supplies his own design** (Figma), build it exactly. Only font sizes and the spacing around elements and text may be adjusted, plus anything he explicitly hands over; anything else that looks off is raised, not changed.
- **One type scale, roles not sizes (Felix, 1 Dec).** Every text takes its size, font and weight from its role in the brand guide's scale (`ref/brand/brand-guide.md`, "Scale"): page heading, section heading, item name, lead, body and buttons, meta. Never a one-off size to make something stand out; a level under another is never larger or louder than it (a day is a section, an order under it is an item). Before adding text to a screen, name its role; if none fits, raise it with Felix instead of inventing one. Mixing sizes screen by screen is how a page turns Frankenstein.

## Skill overrides

The design skills in `.claude/skills/` are third-party, so they are never edited (provenance: `.claude/skills/PROVENANCE.md`). Where a skill conflicts with this project, these rules win:

1. **Real business details** (overrides taste-skill house rule 9). Show the shop's real CVR number, full address, real phone number and email as approved by the owner. Danish e-commerce law requires them, and local SEO needs the same name, address and phone everywhere.
2. **Dynamic app, not static export** (overrides taste-skill step 0). Checkout, payment webhooks and admin need server routes. Run taste-skill's checks and gate against the dev server URL (`--start http://localhost:3000/`).
3. **Chosen, not dealt** (overrides taste-skill step 4). The random palette and type "deal" can produce options. The final palette, type and layout come from the brand work and are recorded with a reason in `ref/Design-Rationale.md`.
4. **Owner's photos only at launch** (narrows taste-skill's stand-in photographs). Stand-ins may appear on preview builds. List each one, and replace every one with the owner's own photos before launch.
5. **The shop's own brand.** Style everything with the `florist-brand` skill and `ref/brand/` (tokens, guide, contrast table). Anthropic's `brand-guidelines` skill, which held Anthropic's colours and fonts, was removed on 17 Nov 2026.
6. **Danish first.** Customer-facing copy is in Danish. Code, commits and internal docs are in English.
7. **pstack yields to the branch rules and to Felix** (installed 15 Dec, user level). Where a pstack skill or playbook says to push, open or merge a pull request, run unattended, or "never block on the human", the Branches section wins: Claude commits locally and Felix pushes and merges. Design choices stay Felix's, and pstack's principles never settle one.

## Skill policy

Standing rule: no skill is added to `.claude/skills/` outside this policy, and an adopted skill is used only for its named job in `.claude/skills/PROVENANCE.md`. Nobody searches for skills before each task.

The four gates run only at a **checkup**, which happens:
- at a phase boundary: design (week 1), build (start of week 2), checkout and payment (start of week 3), hardening (start of week 5);
- when a new kind of task appears that no adopted skill or rule covers;
- when an adopted skill hits its retire-by condition, or keeps producing weak output.

At a checkup, a candidate passes the gates in order and is rejected at the first gate it fails:
1. **Gap:** name the task gap first. If a short CLAUDE.md rule or an existing skill already covers it, stop: no new skill.
2. **Evidence:** real usage reports, Reddit first (r/ClaudeAI, r/ClaudeCode, design subreddits), then a maintained repo with a licence. Reject if the evidence is only popularity, or the repo is abandoned or unlicensed.
3. **Security:** read `SKILL.md`, scripts and hooks. Reject on any risky behaviour that the job does not need.
4. **Trial:** run one small task from the next phase with and without the skill, and compare blind. Reject if the skill is not clearly better, against criteria written down before the run.
5. **Adopt:** pin the commit, add a provenance row with the named job and a retire-by condition.

No forced use: an adopted skill is invoked only when its job comes up.
