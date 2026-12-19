---
title: "Case: webshop for Nikita Nielsen, florist (Nov to Dec 2026)"
date: 2026-12-19
tags: [case, florist-webshop, multimediedesigner, claude-code, openspec, double-diamond]
status: handed in 18 Dec 2026; post-exam, before the hand-over to the owner
---

# Case: webshop for Nikita Nielsen, florist

A six-week education project (Multimediedesigner, MULKØ2025) by Felix Koesgaard, built with Claude Code. A local florist who sold only through Facebook, Instagram and the phone got a webshop that takes orders and payment without her, and a back office that prints each order as a paper ticket for her pinboard. The report, "Fra problem til valg", was handed in on 18 Dec 2026. The shop is not live; it is handed over as a finished package with a go-live guide.

Paste this note as context when working on the case, the portfolio, or a similar project.

## At a glance

| | |
|---|---|
| Client | Nikita Nielsen, trained florist (blomsterdekoratør), workshop and shop in Tuse near Holbæk |
| Period | 10 Nov to 18 Dec 2026 (hand-in 18 Dec) |
| Role | Felix: research, interviews, design decisions, Figma, review, report. Claude (AI): code, tests, research, options, Figma drafts through an MCP, under Felix's rules |
| Deliverables | The shop (frontend and API), the back office, the report (23.978 of 24.000 counted characters), the Figma file, the hand-over sheet and go-live guide |
| Live test build | https://nikita-florist-frontend.vercel.app (test mode, not launched) |
| Figma | https://www.figma.com/design/9KKUA5kULHlRj51KccW0ke/Nikita?node-id=250-1742 (page 07, "Built and tested") |
| Repository | `fek-design/NIkita-florist-ecom` (GitHub); integration branch `DevEnv`, releases on `main` from `v1.0` at the hand-over |
| Size on 19 Dec | 383 commits on `DevEnv` (297 co-authored by Claude), 37 merged pull requests, 15 archived OpenSpec changes, 10 specs, 36 process notes, 18 stack decisions (D), 76 design decisions (DD), 12 design principles (P1 to P12) |
| Tests | 281 backend (Vitest, real Postgres), 72 frontend unit, 38 end-to-end on a phone viewport (Playwright); CI on every push |

## The problem

Every order was a conversation: the customer says what the bouquet is for and what it may cost, and Nikita binds it. That works, but each call takes her away from the flowers.

**Problem statement (from the report, Danish):** "Hvordan designer man en webshop, der tager mindre af en lille blomsterdekoratørs tid end de opkald, den erstatter, og samtidig giver en kunde på mobilen nok klarhed og tillid til at gennemføre en bestilling?"

In English: how do you design a webshop that takes less of a small florist's time than the calls it replaces, and still gives a customer on a phone enough clarity and trust to complete an order?

**Two users pulling in opposite directions, explained as a restaurant:**
- **Nikita is the kitchen.** She needs a ticket she can work from, and every minute at a screen is a minute away from the flowers.
- **The customer is the guest.** She must read the menu on her phone, understand what she gets, and trust the shop enough to pay.

A shop that only serves the kitchen sells nothing. A shop that only serves the guest gives Nikita more work than the phone did.

## Method

- **Double Diamond** (Design Council) for the big phases:
  - discover, week 1;
  - define, weeks 1 to 2;
  - develop, weeks 2 to 5;
  - deliver, weeks 5 to 6.
- **Short loops inside the phases**, spec-driven with OpenSpec. No feature was built before it was explored with Felix and written as a proposal. Every proposal answers three questions:
  - whose problem is it, and how do I know;
  - which options exist, and why are the others rejected;
  - which sign, decided before building, would show that the choice works.

  If nothing can show a choice is wrong, it is labelled an opinion.
- **The written trail:**
  - a process note for every piece of work, with goal, inputs, options, decisions, checks and open questions, including dead ends;
  - a decision log for design (DD-01 to DD-76) and one for the stack (D-001 to D-018);
  - each entry has a principle and an evidence grade: A for a primary source, B for research, C for practice or own reasoning.
- **Felix decides.** Claude never settled a design choice alone. Until 23 Nov that meant 2 to 3 variants per choice. From 23 Nov it was one hi-fi set in Figma, where every element follows a proven pattern (Baymard, Nielsen Norman Group, Shopify Polaris) or the competitor analysis, then improvement through tests.
- **One type scale, by role** (page heading, section heading, item name, lead, body, meta), never a one-off size.
- **Branches:** one branch per piece of work off `DevEnv`, merged by Felix through a pull request when CI is green. `main` only gets tagged releases.

## Timeline

| Date | What happened |
|---|---|
| 10 Nov | Start. Plan, case synopsis, design rationale research |
| 11 to 12 Nov | Lo-fi wireframes: concepts A (date first), B (shop window of single bouquets), C (occasions). Back-office wireframes |
| 16 Nov | First owner interview. She sells occasions, not bouquets; the shop does not go live in the project; delivery is simple |
| 16 to 17 Nov | Stack scaffold, CI, first deploy. Her logo cleaned up and a visual identity built around it; she approved the brand board |
| 19 Nov | Catalogue data model and read API |
| 21 Nov | Felix takes over hi-fi design in Figma; Figwright connected |
| 23 Nov | One hi-fi set for all screens. Mid-build, the discovery that her orders hang as paper tickets on a pinboard: the phone back office is stopped |
| 25 Nov | Customer email checked three times (typo hint, repeat field, shown again before paying) |
| 26 Nov to 10 Dec | Desktop layout in five versions |
| 27 Nov | Second owner interview: tickets should arrive by themselves, "like Interflora". Bon printer chosen |
| Late Nov to 2 Dec | Checkout and payment (Stripe hosted Checkout) |
| 30 Nov to 4 Dec | Owner back office |
| 5 to 6 Dec | Legal and help pages, storefront polish |
| 8 to 10 Dec | Her first photos break four assumptions; photo direction, own photos, cutout template on a kraft gradient |
| 9 Dec | Brand review of all visible text on ten pages |
| 10 Dec | Five AI agent walkthroughs, hardening, GDPR, SEO, hand-over docs, "Eget beløb", desktop hero split |
| 14 Dec | Report template; monitoring specified |
| 16 Dec | Red-team review of the report: decisions argued, evidence missing. Test kit made |
| 17 Dec | Usability test with two people |
| 18 Dec | Hand-in. Same day: new photo of Nikita graded to the hero, desktop hero changed to 4:3 |

## Architecture

- **Frontend:** Next.js 16 (App Router, TypeScript) on Vercel. It never touches the database; server code calls the API, browser code calls `/api/*`, which is rewritten to the API.
- **Backend:** a separate Fastify API (TypeScript) on Vercel. It owns the database (PostgreSQL on Neon, Drizzle migrations), the business rules, payment, email and scheduled jobs. A rule like "how many deliveries fit in a day" lives in one place only.
- **Data stays in the EU:** everything runs in Frankfurt.
- **Money is whole øre** (250 kr. is 25.000 øre), so integers never round wrong. Prices are always computed on the server.
- **Payment:** Stripe hosted Checkout, so card data never touches the shop; MobilePay and cards. Webhooks are checked with a signature, plus the caller's address as a second layer.
- **Email:** SMTP out and IMAP in through a mailbox, with an outbox table and retries; Mailpit locally.
- **Order tickets:** a Star bon printer on CloudPRNT pulls new tickets from the shop itself. It prints an 80 mm ticket per order and a morning sheet with the day's deliveries and pickups.
  - **Backups if the printer fails:** "Print dagens sedler" reprints the day's tickets, every ticket also arrives by mail, and the "I dag" screen lists the day's orders.
- **Scheduled jobs and the nightly encrypted backup** run through GitHub Actions calling the API.
- **Back-office login:** Face ID (a passkey), with a one-time code by email as the fallback. There is no "forgot password", so her inbox is not the only key.

## The seven decisions in the report

| Decision | Serves | Evidence at hand-in |
|---|---|---|
| Occasions in three price levels (about 250, 350, 500 kr.), with the date chosen on the occasion page before the basket (ch. 3) | Guest | Confirmed by Nikita for the kitchen side; held for one of two testers, challenged by the other |
| Orders as printed bon tickets for her pinboard, no status buttons (ch. 4) | Kitchen | Risk before launch; success is every paid order printed in her first week without touching a screen |
| Email checked three times (5.1) | Both | Unresolved. The repeat field was built so autofill filled both fields, so it caught nothing; found in the code on 16 Dec and fixed on a branch |
| Desktop in five versions (5.2) | Guest | Measured on 17 Dec: name, prices and sizes on the first screen at 1280 × 800. No person has tried it on a laptop |
| Trust: real name, address, phone, CVR on every page; delivery fee before the basket; Stripe's own page; only her own photos at launch (5.3) | Guest | Hypothesis; measured after launch as the share of people reaching Stripe who pay |
| One photo per size, cut out at a fixed scale in a template (6.1) | Guest | Did not hold: nobody could tell how big a bouquet is. Size must be described in words and cm |
| Monitoring inside the existing job, one mail to Nikita when something is stuck (6.2) | Kitchen | Specified, not built (0 of 17 tasks); the hand-over test runs before launch |

## Aha moments

- **Ask how she works today, in week 1.** One question, "how do you keep track of your orders now?", would have saved a whole version of the back office. The answer was paper tickets on a pinboard.
- **She sells occasions, not bouquets.** The interview turned the catalogue into one product per occasion in price levels, and picked concept C.
- **A written success criterion is what lets you judge an AI's suggestion.** Where one existed, decisions held the first time. Where it was missing (desktop), the loop ran five times.
- **Write down what you mean, not just what you want.** "A repeat field" was built literally; the point, that the customer types it a second time, was never written, so nothing tested it.
- **Real material is a test in itself.** Stand-in photos hid four problems for three weeks, and stand-in texts hid a fifth.
- **The first real person beat five agents.** In ten minutes a tester found the size problem that five AI personas and Felix had missed.
- **Kitchen and guest** made every trade-off explainable.
- **The tool will take a vague sentence and build something.** "I like how it looks live" produced a narrow column nobody asked for.

## Mistakes and what they taught

**In the design process (Felix's reflection):**
- **Hi-fi came too early.** Hi-fi looks finished before it is, and the phone back office was in hi-fi when it was thrown out. Next time: collect everything first (interview, competitors, her workflow), sketch from it, and write the success criterion before the variants, even when the choice feels like taste.
- **Ground rules are not enough.** Spec-driven development sets rules, but many changes were made on the spot, some rules were followed and some not, and work had to be traced back and checked. A process that keeps changing needs regular quality checks.
- **Tests came too late.** An hour of testing at three points would have saved days:
  - after the first desktop version;
  - on the repeat-email field;
  - on the three concepts before they were built.
- **Client-proxy bias.** Almost everything known about buyers came through Nikita, three competitors and published research. Both testers were family, and her own customer messages were never read.

**In the AI collaboration (from the last two days):**
- **Documents drifted from the real state of the work.** The report said monitoring was "chosen" when it was not built, and called two fixes done while they were unmerged. A stand-in list described a cutout that was not in the shop. A wrong hand-in date sat in about ten files. Nothing checked claims against git.
- **Misreadings of intent:**
  - "cut out media editing" was taken as dropping the cutout service, when it meant doing it after the exam;
  - "the product photo" was taken as a figure in the report, when it meant the Figma template.

  Asking one question would have been cheaper.
- **Shallow visual checks:**
  - the hero crop cut the bouquet from 10 to 18 Dec;
  - a colour match turned black trousers red;
  - a bouquet was measured on a scaled-down preview.

  The rule now: check every breakpoint, at real size, zoomed in on the subject and the dark areas, and measure on a grid.
- **Worktree friction:**
  - a worktree without `node_modules` fails the typecheck;
  - Turbopack fails on symlinked `node_modules`, so webpack is needed;
  - the dev server on port 3000 serves whatever the main folder has checked out.

## Testing and evidence

- **Automated:**
  - 281 backend tests against a real Postgres. Among them: the price is computed on the server, a day never takes more deliveries than it has room for, and a forged Stripe message is rejected;
  - 72 frontend unit tests;
  - 38 end-to-end tests on a phone viewport.

  CI runs a dependency audit, lint, a format check, typecheck, tests and build on every push.
- **Agent walkthroughs, 10 Dec:** five AI personas in a real browser. Two bugs recurred for four of them: the calendar offered a full day, and "Ret" in the basket opened an empty page. Both were fixed the same day.
- **Usability test, 17 Dec:** two people (57 and 20), thinking aloud on one Android phone. Its limits: family members, some help given, stand-in photos, and no sizes in cm.
- **What the test found:**
  - size is not understood;
  - a bug in "Eget beløb" (an empty hint when the amount is too low);
  - the repeat email costs time;
  - the occasions held for one tester and were challenged by the other.
- **Next round:** each person on their own phone, their own occasion, no help, on the public build, and at least one person over 70.

## Working with Claude

- **Division of work:** Felix owned the decisions, the specification, the review and the testing. Claude wrote code from approved proposals, found research, proposed options, drafted Figma screens through the Figwright MCP, and proofread. Nothing merged without green CI. Rejected AI suggestions are recorded:
  - an inkjet printer instead of a bon printer;
  - scaling bouquets to the same height;
  - cropping inside her kraft paper.
- **Rules that shaped the work** (in `CLAUDE.md`):
  - explore before proposing, propose before building;
  - Felix decides design;
  - one branch per piece of work, and Felix merges;
  - a process note before work counts as done;
  - a row in the hand-over sheet for every account, key or personal detail;
  - Danish customer copy;
  - no AI writing style in the report.
- **Skills, kept under a skill policy** (gap, evidence, security, blind trial, then adopt with a pinned commit, a named job and a retire-by condition):
  - **Adopted:** `design-taste-frontend` for UI build quality, `stripe-best-practices`, the OpenSpec skills, and `florist-brand`, made in the project from the brand guide.
  - **Retired:** Mobbin (no paid plan), and two brand skills once `florist-brand` existed.
  - **MCP:** Figwright, pinned to 0.7.0, for Figma in both directions.
- **What paid off most:**
  - the project's own skill, more than the imported ones;
  - scripts that make visual and number work repeatable: the character count, the photo grade, the colour match;
  - the process notes, which made the report writable in days.

## The report

- **Title:** "Fra problem til valg: en webshop til en lokal blomsterdekoratør, bygget i to diamanter og mange små løkker". Draft v7 was handed in, at 23.978 of 24.000 counted characters.
- **Chapters:**
  - introduction;
  - method;
  - discover;
  - define;
  - develop (mail, desktop, trust);
  - deliver (photos, hand-over);
  - what worked and what was not measured (Table 1: decision, success criterion, test, result);
  - foundation (stack, laws, brand, legal);
  - reflection;
  - conclusion.
- **Appendices:** the decision log, principles and laws, other stories in short form, and the tests.
- **Closing thought:** the real work, running and launching the shop, starts now.

## Status on 19 Dec, before the hand-over

| Item | State |
|---|---|
| `fix/custom-amount-hint` ("Eget beløb" hint) | Ready on a branch, not merged |
| `fix/email-repeat-autofill` (browser fills only the first field) | Ready on a branch, not merged |
| Monitoring and alerts | Specified (OpenSpec change `monitoring-alerts`), 0 of 17 tasks built |
| Cutouts of her photos in the template | After the hand-in, before launch; how the service continues is agreed with her |
| Bouquet sizes in words and cm | Field exists; text to be written per size before launch |
| Her written consent to the photos; ownership confirmed | Before launch |
| Domain, live Stripe keys, passkeys again on her own domain | At go-live (see `docs/handover.md`) |
| Hand-over test: a deliberate failure gives one mail within 15 minutes | Before launch |
| Tablet hero band | Still wider than 16:10 and loses leaf tips; a layout question for Felix |
| Photo of Nikita | Live build uses the original from 10 Dec; the report and Figma use the new one (DSCF7217) |

## Reusable assets for the library

- **Formats:**
  - the process note (goal, inputs, options with rejections, decisions with a principle or "opinion", checks, open questions);
  - the decision log entry (what, why, principle, evidence grade, rejected variants, how it is tested);
  - the decision card (problem, options, success, choice, grade).
- **Rules worth carrying to every project:**
  - problem first and success criterion before the options;
  - the type scale by role;
  - no AI writing style;
  - one hi-fi set, then tests;
  - list every frame before building a screen.
- **Scripts:**
  - `docs/report/pdf-tools/count.py` (counted characters);
  - `ref/brand/scripts/grade-photo.cjs` (the shop's photo grade);
  - `ref/brand/scripts/match-photo.cjs` (moves a photo's colour toward a reference without its red or saturation, and keeps blacks black);
  - the contrast table generator.
- **Checks:**
  - the proofread order: language, terms, numbers against sources, citations both ways, references;
  - visual checks at 390, 768, 1024 and 1280;
  - checking claims against git before any hand-in.

## Going forward (Orca and new projects)

1. **Make each repo safe for parallel worktrees:**
   - a test database per worktree (this repo's tests recreate one shared `florist_test`);
   - ports per worktree;
   - a setup script for dependencies and env files.
2. **Write OpenSpec proposals on the integration branch and apply each change in its own worktree.** Run two or three workers at most, and keep design decisions behind a decision gate.
3. **Add a fresh-context reviewer**, preferably a different model, that checks each diff against its spec and scenarios.
4. **Turn rules that must always hold into hooks:**
   - format on edit;
   - block pushes to `main` and `DevEnv`;
   - no em dashes in report text;
   - a reminder for the hand-over sheet when an `.env.example` changes.

   Keep `CLAUDE.md` for the rules that must always apply, and move procedures into skills.
5. **Schedule a check of claims against reality**, plus a regular quality pass.
6. **Move personal rules and formats into user-level rules or a personal skill**, so they follow every project instead of living in one project's memory.

## Where things are in the repository

- Case and plan: `ref/Case Synopsis - Felix.md`, `ref/Roadmap.md`, `ref/Design-Rationale.md`
- Decisions: `docs/design-decisions.md` (DD), `docs/decisions.md` (D)
- Process notes: `docs/process/`
- Specs and changes: `openspec/specs/`, `openspec/changes/`
- Brand: `ref/brand/` (tokens, guide, contrast table, logo, fonts)
- Design versions and screenshots: `docs/design/`
- Research and tests: `docs/research/`
- Report drafts and PDF tools: `docs/report/`
- Hand-over: `docs/handover.md`, `docs/runbook.md`, `docs/gdpr.md`
- Older portfolio fact sheet (24 Nov): `docs/portfolio-case-export.md`
