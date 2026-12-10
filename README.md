# Nikita Nielsen · florist webshop

A webshop for a local florist in Tuse, Denmark, who today sells only through social media. Customers choose a bouquet by occasion in three sizes, pick a delivery or pickup day, and pay with MobilePay or card. The owner runs the shop from her phone: orders print themselves on a receipt printer, and she registers phone orders and sales in the shop in the same system.

A 6-week education project (10 Nov – 20 Dec 2026) by Felix, judged on the reasons behind every design choice as much as on the code.

> **Status, 4 Dec 2026 (an interim snapshot).** Storefront, checkout with Stripe (test mode) and the owner's back office are built and tested. Next: usability tests, legal pages, the hardening week, the owner's own photos, and the hand-over. The open items are in [ref/Roadmap.md](ref/Roadmap.md) under "Carried over".

## Read these first

| If you want to know…                                               | Read                                                               |
| ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| What the shop is and for whom                                      | [ref/Case Synopsis - Felix.md](ref/Case%20Synopsis%20-%20Felix.md) |
| The plan, the dates and the working rules                          | [ref/Roadmap.md](ref/Roadmap.md)                                   |
| Why things are designed the way they are (principles P1–P12)       | [ref/Design-Rationale.md](ref/Design-Rationale.md)                 |
| How to work in this repository (with or without Claude)            | [CLAUDE.md](CLAUDE.md)                                             |
| Every design decision, with its reason and what was rejected       | [docs/design-decisions.md](docs/design-decisions.md)               |
| Every technical decision and dependency                            | [docs/decisions.md](docs/decisions.md)                             |
| Every account, key and secret, and what happens to it at hand-over | [docs/handover.md](docs/handover.md)                               |
| How each piece of work was thought through, dead ends included     | [docs/process/](docs/process/)                                     |
| Running the shop: deploy, roll back, what to do when it breaks     | [docs/runbook.md](docs/runbook.md)                                 |
| How the owner uses the back office (Danish)                        | [docs/owner-manual.md](docs/owner-manual.md)                       |
| Personal data: map, processors, retention, requests (GDPR)         | [docs/gdpr.md](docs/gdpr.md)                                       |

## How it is built

Two npm workspaces. The browser only ever talks to the frontend; the frontend talks to the backend; only the backend touches the database.

```
phone browser ──> frontend (Next.js 16) ──/api/*──> backend (Fastify) ──> Postgres
                                                        ├── Stripe (payment)
                                                        ├── SMTP (order emails)
Star receipt printer ──polls /api/cloudprnt───────────────┘
GitHub Actions ──every 15 min and each morning──> /api/jobs/*
```

- **`frontend/`**: Next.js 16, App Router, TypeScript. The shop at `/`, the owner's back office at `/vaerksted` (Danish for "the workshop"; deliberately not `/admin`, which scanners try first).
- **`backend/`**: Fastify, TypeScript, Drizzle ORM. Owns the database (migrations in `backend/drizzle/`), the business rules (prices, capacity, dates), payment, email, printing and the scheduled jobs.
- **Hosting**: two Vercel projects and a Neon Postgres database (Frankfurt). Every backend deploy applies the migrations itself.
- **Brand**: tokens, fonts and the guide in [ref/brand/](ref/brand/). Customer-facing copy is Danish; code, commits and docs are English.

## Run it locally

Needs Node 22 and Docker.

```sh
npm ci
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env.local   # then set JOB_SECRET: openssl rand -hex 32
docker compose up -d                         # Postgres on :5432, Mailpit on http://localhost:8025/
npm run db:migrate -w backend
npm run db:seed -w backend                   # placeholder catalogue; safe to run again
npm run dev -w backend                       # http://localhost:4000/
npm run dev                                  # http://localhost:3000/
```

- **Emails** never leave your machine locally: open Mailpit at http://localhost:8025/ to read them (order confirmations, the owner's slips, sign-in codes).
- **The back office** needs an owner account: `npm run owner:create -w backend` asks for an email and a password in a hidden prompt. Sign in at http://localhost:3000/vaerksted with that password and the code Mailpit receives.
- **Payments** need Stripe test keys in `backend/.env.local` and `stripe listen`; without them everything else works and the payment tests are skipped.

## Check your work

| Command (from the root)                                       | What it does                                                                                |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `npm run lint` · `npm run typecheck` · `npm run format:check` | Code style and types, both workspaces                                                       |
| `npm test`                                                    | Unit and integration tests; the backend's run against a real Postgres, so Docker must be up |
| `npm run build`                                               | Production build of both apps                                                               |
| `npm run test:e2e`                                            | Playwright on a phone viewport, against the running apps and the seeded database            |

CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs the audit, lint, format check, typecheck, tests and build on every push and pull request.

## How work flows

- **Branches.** `DevEnv` is the integration branch and what GitHub shows by default. `main` gets tagged releases only; the first is `v1.0` at the hand-over (9 Dec 2026), so until then `main` still holds only the project's first commit, on purpose. Every piece of work has its own branch off `DevEnv` (`feature/…`, `fix/…`, `docs/…`) and comes back through a pull request once CI is green and it works in the running app.
- **Plan before building.** New features start as an OpenSpec change in [openspec/](openspec/): explore the problem, propose, then build. The finished changes are in `openspec/changes/archive/`; what the system does today is in `openspec/specs/`.
- **Design is Felix's.** Screens are built from Felix's Figma hi-fi set exactly; anything not in a frame is marked as a proposal and decided by him. Every decision gets an entry in the design log.
- **Write it down as it happens.** Each piece of work gets a process note in `docs/process/`; nothing is rewritten afterwards to look planned, and nothing is deleted.
- **Secrets never go in the repository or in chat.** They live in Vercel, GitHub secrets or your local `.env.local`, and each has a row in the hand-over sheet.
