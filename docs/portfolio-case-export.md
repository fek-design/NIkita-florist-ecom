# Portfolio case export: florist webshop

**Exported:** 24 Nov 2026, from branch `feature/storefront` (HEAD `55d4d735`), plus `feature/hifi-design` (HEAD `85297550`) read with `git show` without checking it out. Files that exist only on that branch are cited as `hifi:<path>`.
**Purpose:** source facts for a portfolio write-up. Every claim cites its file (path:line) or decision number. **UNKNOWN** means the records don't say.

> Read section 11 before publishing anything. The client's name is in the logo, the Figma file name, the repository name and the hosting URLs.

---

## 1. Summary

The client is a small local florist in Denmark that sold only through social media (`ref/Case Synopsis - Felix.md:5`). Its main sale is a phone call: the customer gives an occasion (anledning) and a budget, and the owner designs the bouquet (`docs/process/2026-11-12-back-office-wireframes.md:12`). Before this project there was no webshop and no order system. Orders hang as paper on a pinboard (`hifi:docs/process/2026-11-23-hifi-design.md:37`). The project is a 6-week student project, 10 Nov – 20 Dec 2026 (`ref/Roadmap.md:3`). It builds an API-driven, full-stack webshop: a Next.js storefront, a separate Fastify API with Postgres, Stripe hosted Checkout (test mode), email over SMTP/IMAP, and a back office for the owner (`docs/decisions.md` D-001 to D-011). The catalogue is one product per occasion, each sold in three budget tiers: Small, Medium, Large (Lille, Mellem, Stor) (`docs/process/2026-11-16-owner-interview.md:15`, D-014). The shop will **not** go live within the project. The deliverable is a finished package plus a go-live guide (`ref/Roadmap.md:19`).

## 2. Roles

How work was split, as recorded. Commit authorship: all 127 commits on all branches are authored by Felix. 105 carry a `Co-Authored-By: Claude` trailer (95 Opus 5.5, 10 Fable 5.2). 21 are merges, and 2 non-merge commits have no trailer: the initial setup and one revert (`git log --all`, counted 24 Nov). The trailer shows Claude was involved. It does not show how much of each commit Claude wrote.

**Felix (the student)**
- Held the owner interview (`docs/process/2026-11-16-owner-interview.md:3`) and made the competitor boards with his own notes (`ref/competitor/*.pdf`; `hifi:docs/process/2026-11-23-hifi-design.md:23-29`).
- Drew the logo, supplied the palette and the 60/30/10 ratio, and chose Ancizar Serif (`docs/process/2026-11-16-brand-identity.md:16-22`, 41). Chose the body font: system font first, then Inter, against Claude's recommendation of Ancizar Sans (same file, lines 73-111).
- Designed the front page in Figma himself (DD-01). Made every key design call: each DD entry says "Felix's call" or "Felix's choice" (`docs/design-decisions.md`).
- Proposed the till-style registration of phone orders, after correcting Claude's framing of it as a payment problem (DD-21; `hifi:docs/process/2026-11-23-hifi-design.md:45`).
- Chose the stack direction: a separate backend, SMTP/IMAP (D-009, D-011). Pushes and merges every pull request (`CLAUDE.md`, Branches).
- Hands-on infrastructure: ran the first Neon migration and found the cause of the Vercel crash (`docs/process/2026-11-16-stack-and-scaffold.md:79, 82`). Ran the TLS-refusal test (same file, line 90). Checked MobilePay in Stripe test mode (D-004).

**Claude (AI, under Felix's rules)**
- Wrote the code, tests and scaffold (process notes, task notes). Felix's rule is "Every diff is read" (`ref/Roadmap.md:61`).
- Built the lo-fi wireframes, three storefront directions plus the back office (`docs/process/2026-11-11-lofi-wireframes.md`, `docs/process/2026-11-12-back-office-wireframes.md`).
- Built the front-page variant board, the icon-weight comparison and three footer variants for Felix to choose from (`docs/process/2026-11-19-storefront.md:24-34`).
- Drew the hi-fi set S1–S8 and B1–B8 in Figma through Figwright. It started from Felix's cloned front page and applied his logged decisions (`hifi:docs/process/2026-11-23-hifi-design.md:34-46`).
- Wrote scripts that crop and recolour the logo without editing its paths, and compute the contrast table (`docs/process/2026-11-16-brand-identity.md:43, 116`).
- Who drafted the Design Rationale is **UNKNOWN**: the file names no author.

**The client (owner)**
- Answered the interview: occasion-based concept, tiers, delivery area and flat fee, pickup, one admin user (`docs/process/2026-11-16-owner-interview.md:12-19`).
- Chose concept C, occasions (Anledninger) (`docs/process/2026-11-19-storefront.md:12`).
- Gave the idea of paper as the background (`docs/process/2026-11-16-brand-identity.md:20`). Approved the brand board on 17 Nov (same file, line 161).
- Described her paper-based way of working, which caused hi-fi v2 (`hifi:docs/design/versions/v2/CHANGELOG.md:8`). Asked for "simple", which caused DD-24.
- All of her input so far was relayed through Felix. "Nothing here is confirmed in writing by the owner yet" (`docs/process/2026-11-16-owner-interview.md:101`).

## 3. Stack and hosting

| Layer | What | Version in repo | Source |
|---|---|---|---|
| Frontend | Next.js, App Router, TypeScript | next 16.4.6, react 19.3.0 | `frontend/package.json`; D-001 |
| Backend | Fastify, TypeScript, ES modules | fastify ^5.12.8 | `backend/package.json`; D-009 |
| Database | PostgreSQL 17, Drizzle ORM, `postgres` driver | drizzle-orm ^0.45.4, postgres ^3.4.9 | D-002; `backend/package.json` |
| DB hosting | Neon free plan, Frankfurt (AWS eu-central-1) | — | D-002 |
| Hosting | Vercel Hobby, two projects (frontend, backend), functions in Frankfurt; preview per branch, `DevEnv` = staging, `main` = production | — | D-003; `docs/handover.md:13` |
| Payment | Stripe hosted Checkout, test mode, MobilePay checked in test mode | — | D-004 |
| Email | SMTP out, IMAP in, through a mailbox; outbox table and retries; Mailpit locally | provider not chosen | D-011 |
| Scheduled jobs / backups | GitHub Actions calling `POST /jobs/<name>`; nightly encrypted `pg_dump` (planned) | — | D-012 |
| Fonts | Ancizar Serif and Inter, self-hosted and subset, via `next/font/local` | — | B9, B10 (`ref/Design-Rationale.md:203-204`); `docs/process/2026-11-19-storefront.md:36` |
| Icons | Phosphor, Light weight | — | DD-07 |
| Testing | Vitest (both apps), backend route tests with Fastify `inject()` against a real Postgres, Playwright on a phone viewport | vitest ^3.2.7, @playwright/test ^1.65.1 | `docs/decisions.md:128-141`; D-014 |
| CI | GitHub Actions on every push and PR: `npm audit --omit=dev --audit-level=high`, lint, Prettier check, typecheck, tests, build; Postgres 17 service container | actions/checkout v5, setup-node v5, Node 22 | `.github/workflows/ci.yml:40-52` |
| Design tooling | Figma, with Figwright MCP pinned to 0.7.0 | 0.7.0 | D-015 |
| Planning | OpenSpec (proposal → design → spec deltas → tasks → archive) | — | `docs/playbook.md:28` |
| Money | Whole øre as integers | — | D-007 |

## 4. Timeline

| Date | Milestone | Source |
|---|---|---|
| 10 Nov 2026 | Project start; first commit; design rationale research accessed | `ref/Roadmap.md:3`; git log; `ref/Design-Rationale.md:238` |
| 11 Nov | Lo-fi wireframes, three storefront directions | `docs/process/2026-11-11-lofi-wireframes.md` |
| 11–12 Nov | Finding: main sale is a phone call with occasion + budget; back-office wireframes | `docs/process/2026-11-12-back-office-wireframes.md:12` |
| 16 Nov | Owner interview recorded: concept C, tiers, not going live in the project | `docs/process/2026-11-16-owner-interview.md` |
| 16–17 Nov | Stack scaffold, CI, first deploy to Vercel, Neon connected | `docs/process/2026-11-16-stack-and-scaffold.md` |
| 17 Nov | Brand finished and approved by the owner | `docs/process/2026-11-16-brand-identity.md:161` |
| 19 Nov | Catalogue data model and read API merged (58 backend tests); frontend reaches backend on Vercel | `docs/process/2026-11-19-catalog-data-model.md:65`; `docs/process/2026-11-16-stack-and-scaffold.md:84` |
| 21 Nov | Felix takes over hi-fi design in Figma (DD-01); Figwright connected | `docs/process/2026-11-19-storefront.md:26-27` |
| 23 Nov | Hi-fi v1 and v2 frozen; DD-15 to DD-24; storefront build starts (brand into frontend) | `hifi:docs/design/versions/README.md:7-8`; `docs/process/2026-11-19-storefront.md:35` |
| 23–29 Nov (planned) | Checkout and payment | `ref/Roadmap.md:76` |
| 7–13 Dec (planned) | Hardening, usability test with 3–5 people | `ref/Roadmap.md:78, 184` |
| 20 Dec (planned) | Hand-in | `ref/Roadmap.md:3` |

**Status on 24 Nov 2026:**
- **Not live** as a shop, and will not be within the project (`ref/Roadmap.md:19`).
- Storefront change: 7 of 26 tasks ticked (`openspec/changes/archive/2026-12-02-storefront/tasks.md`, counted).
- Pages, cart, checkout and back office are designed (hi-fi v2) but not built.
- **URLs:** a staging frontend exists at `nikita-florist-frontend.vercel.app`. It serves a placeholder Danish home page and a status page built at import (`docs/process/2026-11-16-stack-and-scaffold.md:84`). Staging backend: `nikita-florist-ecom-git-devenv-fekdesign.vercel.app` (same file, line 83). Both contain the client's name. No public URL suitable for a portfolio: **UNKNOWN / none yet**.

## 5. The problem (from discovery)

- **Sales today:** "her main sale is a phone call where the customer gives an occasion and a budget, and she designs the bouquet. She says she is too busy to get a shop running." (`docs/process/2026-11-12-back-office-wireframes.md:12`)
- **Design goal that followed:** "show that the admin *relieves* her. She says she is too busy to run a webshop, so every screen has to take less time than the phone calls it replaces." (same file, line 8)
- **Her way of working:** "The owner works analogue: technology is a medium she accepts, not something she enjoys; less time on the screen means more time with flowers. Today her orders hang as paper on a pinboard, and she prefers printed slips." (`hifi:docs/process/2026-11-23-hifi-design.md:37`)
- **Products:** "Occasion bouquets in budget tiers. Each occasion is one product." (`docs/process/2026-11-16-owner-interview.md:15`)
- **Delivery:** local only, town area, one flat fee; pickup in the shop offered (`docs/process/2026-11-16-owner-interview.md:17, 50`).
- **Going live:** "Not live on her own domain by the end of the project. The goal is a finished package she can take into use when her schedule allows" (same file, line 16).
- **The customer side (hypotheses, grade C, not yet confirmed):** gift senders on phones arriving from Instagram; local regulars wanting pickup; sympathy and wedding buyers under time pressure (`ref/Design-Rationale.md:52-54`).
- **Caveat:** no verbatim owner quotes exist. All interview material is Felix's relayed notes (`docs/process/2026-11-16-owner-interview.md:3, 101`).
- **Lesson recorded by the project:** the paper/pinboard insight "came in week 3 and reshaped the whole back office. Ask it in week 1." (`docs/playbook.md:40`)

## 6. Key decisions (for a frontend hiring manager)

Each entry: the decision, what was rejected and why, and the evidence grade (A primary, B reputable secondary, C practitioner advice or own inference; `ref/Design-Rationale.md:20-24`).

**DD-16 / DD-17: orders reach the owner on paper; the pinboard is the status** (`hifi:docs/design-decisions.md`, DD-16, DD-17)
- **Decision:** every order becomes an 80 mm receipt-layout slip (emailed until a printer exists), plus a morning sheet at 7:00. There are no status buttons: a slip on the board is to do, a slip taken down is done.
- **Rejected:**
  - managing orders on the phone (the v1 back office), because she treats technology as a medium;
  - a printer with its own email address, because no printer exists yet;
  - one-tap statuses, and a QR code to scan.
- **Grade:** C (the owner's way of working, via Felix).

**DD-14: delivery facts on the occasion page only** (`docs/design-decisions.md:96-101`; reason added in `hifi:docs/design-decisions.md`)
- **Decision:** the fee shows as soon as a postcode is entered on the occasion page, before the cart, not on the front page.
- **Felix's reason:** let the customer fall in love with the product first. The project states openly that this pulls against principle P3 ("no surprise costs").
- **Rejected:** a delivery block on the front page (a); the facts in the footer (b).
- **Grade:** C. A usability task is written to test it.

**DD-12: Linen placeholders; photos load without layout jumps** (`docs/design-decisions.md:85-88`)
- **Decision:** every photo reserves its size and shows Linen while loading. Below-the-fold photos lazy-load, and the hero loads first.
- **Rejected:** the wireframe-kit greys `#E6E6E6` / `#DFDFDF`.
- **Grade:** A for the threshold (Google, CLS ≤ 0.1), C for the rest. Test: Lighthouse CLS < 0.1, **not yet run**.

**DD-20: owner signs in with a passkey** (`hifi:docs/design-decisions.md`, DD-20)
- **Decision:** "Log in with Face ID" (Log ind med Face ID) first. Password plus a 6-digit SMS code is the fallback. "Remember me for 30 days" (Husk mig i 30 dage).
- **Rejected:** an authenticator app (too complicated for the owner); password only (the spec needs a second factor).
- **Grade:** A (NIST SP 800-63B rates passkeys phishing-resistant multi-factor).

**DD-24: supporting text toned down to Sand** (`hifi:docs/design-decisions.md`, DD-24)
- **Decision:** descriptions, hints and meta text use the role token `--color-text-muted`. That is Sand on Paper, 5.1:1, which passes AA. On Linen panels the text stays Ink, because Sand on Linen is only 3.8:1.
- **Rejected:** removing the optional text (it answers real questions); a new grey outside the palette.
- **Grade:** C.

**Runner-up, if a sixth is wanted: DD-09, navbar logo at the brand minimum** (`docs/design-decisions.md:70-74`). The mockup's 58 px logo was rejected because its capitals measured about 5 px tall. The logo was set to 110 px. Grade C (measured).

## 7. Process highlights

**Design rationale.** Twelve principles, P1–P12, written before any screen. Each has its evidence, a grade, "So we:" and "Verify:" (`ref/Design-Rationale.md:60-167`). In short:
- P1 Mobile first, built for the in-app browser
- P2 The delivery date comes first
- P3 No surprise costs
- P4 Guest checkout only
- P5 Pay the way Danes pay (MobilePay)
- P6 The photos are the product
- P7 Speed is a design constraint
- P8 Trust is local and real
- P9 Accessible by default (WCAG 2.1 AA)
- P10 Written to be found and quoted (SEO + GEO)
- P11 A brand from the shop, not from a template
- P12 Legal clarity is part of the UX

The rule: every decision cites a principle, a law or a test result, or is labelled *opinion* (`ref/Design-Rationale.md:14`). Brand decisions B1–B12 follow the same format (lines 193-206).

**Mode A and mode B hi-fi** (`docs/playbook.md:66-77`)
- **Mode A:** Felix designs a screen in Figma, and Claude builds it exactly. Only font sizes and spacing may change, plus what he explicitly hands over (DD-01).
  - In practice: Claude read the values through Figwright and raised the deviations rather than changing them. The 12 px body text, 8 px radius, wireframe greys, black text and 58 px logo became DD-02 to DD-13 (`docs/process/2026-11-19-storefront.md:28`).
  - Reading the PDF export was a dead end: font weights and stroke widths were lost (same file, line 27; D-015).
- **Mode B:** for the screens Felix did not draw, one hi-fi set from proven patterns (DD-15). Every element cites a source key:
  - Baymard BM-*, Shopify Polaris, NIST, or the competitor boards CMP-B/I/K (`hifi:openspec/changes/archive/2026-12-02-hifi-design/design.md:22-34`);
  - Apple/Material bottom navigation was added later (`hifi:docs/process/2026-11-23-hifi-design.md:36`);
  - anything without a source was tagged with a yellow "Proposal" (Forslag) tag for Felix to decide.
  - The four proposals were decided in DD-22.
  - Variants per choice (the earlier method) were dropped for this: there were four weeks left, and tests on the live page are better evidence (`hifi:docs/process/2026-11-23-hifi-design.md:21`).

**Design versions** (`hifi:docs/design/versions/README.md`)

| Version | Caused by | Key changes | Source |
|---|---|---|---|
| v1 · 23 Nov | First set from patterns and competitor boards, before the owner's input | S1–S8 storefront, B1–B6 back office; frozen early when the paper insight arrived | `hifi:docs/design/versions/v1/CHANGELOG.md:8-15` |
| v2 · 23 Nov | The owner's analogue way of working | Back office moved to paper slips and a morning sheet; tab bar reduced to Today · Occasions · Delivery (I dag · Anledninger · Levering); pickup in one-hour slots (DD-18); delivery "during the day" (i løbet af dagen) with not-home instructions (DD-19); passkey sign-in (DD-20); phone and shop orders registered like a till (DD-21); sales screen replaced by a monthly email | `hifi:docs/design/versions/v2/CHANGELOG.md:12-26` |
| v3 (working, not frozen) | Will be the owner's first test of the built shop | So far: supporting text in Sand (DD-24) | `hifi:docs/design/hifi/working-v3/README.md` |

**Usability-test findings: none yet.** The usability test is planned for week 5, 7–13 Dec (`ref/Roadmap.md:184`; `ref/Design-Rationale.md:231`). The owner's first test of the built shop has not happened (`hifi:docs/design/versions/v2/CHANGELOG.md:35`). Each DD has a planned "Test:" line, but no results.

**Other process features worth showing**
- Dead ends are recorded and not rewritten (`CLAUDE.md`, Process log). Examples:
  - a guessed viewport height corrected by measurement (`docs/process/2026-11-19-storefront.md:25`);
  - a timed-out Figma batch retried blindly, which created duplicates (`hifi:docs/process/2026-11-23-hifi-design.md:35`);
  - SQL error text leaking in a 500 response, found on the preview and fixed (`docs/process/2026-11-19-catalog-data-model.md:38`);
  - the font subsets missing ✓ ‹ • (`docs/process/2026-11-19-storefront.md:39`).
- A drift test keeps the frontend's copied tokens equal to the brand source (`docs/process/2026-11-19-storefront.md:37`).
- Skill policy with four gates. One logo skill was trialled blind and rejected because neither output was clearly better (`docs/process/2026-11-10-skill-curation.md:110`).

## 8. Proof (measured only)

| Measure | Result | Date | Source |
|---|---|---|---|
| Unit and integration tests | **Frontend 7 passed (2 files); backend 58 passed (12 files)** | 24 Nov 2026, `npm test` run for this export on `feature/storefront` with local Docker Postgres | this export |
| Earlier test counts | 58 backend, 4 frontend | 19 Nov | `docs/process/2026-11-19-catalog-data-model.md:65` |
| Playwright e2e | 3 test declarations (`home.spec.ts` 1, `status.spec.ts` 2); smoke test passed on a Pixel 7 viewport on 16 Nov | **not run for this export** | `docs/process/2026-11-16-stack-and-scaffold.md:52` |
| CI | Green on `feature/stack-and-scaffold`; a deliberate red test failed CI at the test step; green on first run with the Postgres service | 16 & 19 Nov | `docs/process/2026-11-16-stack-and-scaffold.md:57-58`; `docs/process/2026-11-19-catalog-data-model.md:40` |
| Dependency audit | `npm audit --omit=dev`: 0 vulnerabilities; CI fails on high/critical | 17 Nov | `docs/decisions.md:144` |
| Font weight | 76.9 KB for all shipped fonts, under a 100 KB budget | 17 Nov | `docs/process/2026-11-16-brand-identity.md:111` |
| Logo raster | navbar half-moon 11.9 KB at 2x (SVG master 800 KB, not used in the header) | 17 Nov | `docs/process/2026-11-16-brand-identity.md:57` |
| Contrast | Ink/Paper 13.0:1, Ink/Linen 9.8:1, Sand/Paper 5.1:1, Paper/Sand 5.1:1; Sand/Linen 3.8:1 (large text only); Ink/Sand 2.6:1 forbidden; error 6.9:1 and success 6.7:1 on Paper | 17 Nov, computed from tokens | `docs/process/2026-11-16-brand-identity.md:118-128`; `ref/brand/contrast.md` |
| Third-party requests | Brand board and specimen load only local fonts, zero outside requests | 17 Nov | `docs/process/2026-11-16-brand-identity.md:89, 146` |
| Security checks | Git history searched for secrets (none); Neon refused a non-TLS connection | 19 Nov | `docs/process/2026-11-16-stack-and-scaffold.md:88-90` |

**Not measured:**
- **Lighthouse / Core Web Vitals:** not measured. The baseline is an open task (`openspec/changes/archive/2026-12-02-storefront/tasks.md:44`).
- **Bundle size:** not measured.
- **Automated accessibility checks (axe or similar):** not run. Planned for week 5 (`ref/Design-Rationale.md:139`).
- **Usability metrics:** none (see section 7).

## 9. Media candidates

The Figma file "Nikita" was **not reachable**. Figwright was connected on 24 Nov, but the only open file was "CV" (`list_files`), so no pages or frames could be listed. Known from the records: Felix's front page is frame **`102:7661`** in "Nikita" (`hifi:openspec/changes/archive/2026-12-02-hifi-design/design.md:3`). The v1 and v2 page names are in `hifi:docs/design/versions/README.md:7-8`. Every other node id is **UNKNOWN**. The candidates below were picked from the records; I did not open the images.

| # | Candidate | Side | Path / node | Mockup |
|---|---|---|---|---|
| 1 | Hi-fi v2 storefront set (front page → occasion → cart → checkout → confirmation) | Shop | `hifi:docs/design/versions/v2/storefront.png`; front page frame `102:7661` | Phone |
| 2 | Paper slip, morning sheet and emails (P1, P2, E1, E2) | Back office | `hifi:docs/design/versions/v2/paper-and-email.png` | Laptop or flat lay |
| 3 | Hi-fi v2 back office (Today (I dag), passkey sign-in, new phone order) | Back office | `hifi:docs/design/versions/v2/back-office.png` | Phone |
| 4 | v1 vs v2 back office, before/after the paper insight | Back office | `hifi:docs/design/versions/v1/back-office.png` + v2 | Two phones |
| 5 | Felix's own front page as designed in Figma | Shop | `docs/design/storefront/figma/front-page-felix-2026-11-21.png` | Phone |
| 6 | Footer variants A/B/C, chosen C | Shop | `docs/design/storefront/footer-variants.png` | Phones side by side |
| 7 | Icon weight comparison against the logo | Process | `docs/design/storefront/icon-weights.png` | Laptop |
| 8 | Brand board (palette, contrast pairings, components) | Process | `ref/brand/brand-board.html` (serve locally, `docs/process/2026-11-16-brand-identity.md:138`) | Laptop |

Also available: the lo-fi wireframes (`ref/wireframes/lofi/index.html`) and the rejected front-page variant board (`docs/design/storefront/front-page-variants.png`).

**Warnings for all of them:**
- The logo spells the client's name, and the front page has a "Visit Nikita" (Besøg Nikita) section.
- The hi-fi photos are stand-ins from Felix's mockup (`hifi:docs/design/versions/v1/CHANGELOG.md:21`). Their source and licence are UNKNOWN.

## 10. Copy draft (English)

Status words such as "designed" and "build started" are true on 24 Nov 2026. Update them before publishing.

**a. Card**
- Title: **Phone-first florist webshop** (3 words)
- Client tag: **Local florist**

**b. Dark section: the thesis**
- Eyebrow: **Design for the owner**
- Headline: **Her pinboard became the back office** (6)
- Body (58 words): A local Danish florist sold only through social media and phone calls, and keeps orders as paper slips on a pinboard. Instead of a dashboard she would have to watch, I shaped the back office around that habit: every order prints as a receipt-sized slip, a morning sheet lists the day, and a slip taken down means done.

  *Sources:* `ref/Case Synopsis - Felix.md:5`; back-office note line 12; DD-16; DD-17.

**c. Light section: how it was built**
- Eyebrow: **How it was built**
- Headline: **Every choice traced to evidence** (5)
- Body (55 words): Before any screen, the project set twelve design principles, each graded by its evidence: statute and official statistics, reputable research, or our own hypothesis to test. Every decision since cites one or is labelled opinion. I design key screens in Figma; Claude builds them exactly through a Figma connection and flags anything without a source.

  *Sources:* `ref/Design-Rationale.md:14-24`; DD-01; DD-15.
- Feature 1
  - Icon idea: balance scale, or a numbered list
  - Title: **Decisions logged, not assumed** (4)
  - Body (27 words): Twenty-four logged design decisions, most with the rejected options, an evidence grade and a planned test. Dead ends stay in the record instead of being rewritten afterwards.

    *Sources:* `hifi:docs/design-decisions.md` DD-01–DD-24; `CLAUDE.md` Process log.
- Feature 2
  - Icon idea: gauge, or a contrast/half-circle icon
  - Title: **Fast and accessible by default** (5)
  - Body (28 words): Self-hosted, subset fonts at 76.9 KB in total. Every colour pairing computed against WCAG AA. Photos specified to reserve their space. 65 automated tests run on every push.

    *Sources:* section 8; DD-12; CI config.

**d. Media section: the result**
- Eyebrow: **The result so far**
- Headline: **Two versions, one real constraint** (5)
- Body (49 words): Version one followed proven e-commerce patterns. Version two followed the owner: orders on paper, pickup in one-hour slots so nobody waits, delivery during the day with not-home instructions, and Face ID sign-in first. The storefront is now being built on Next.js and a Fastify API, with usability tests planned.

  *Sources:* v1 and v2 changelogs; DD-18 to DD-20; storefront note line 35; `ref/Roadmap.md:184`.
- Media under it: candidate 1 (v2 storefront on a phone), with candidate 2 (paper slip and morning sheet) beside it as the back-office proof.

## 11. Confidentiality: what must not appear publicly without the client's consent

**Client identity**
- The shop and owner's name appears in:
  - the logo artwork (it spells the name; `docs/process/2026-11-16-brand-identity.md:68`);
  - the brand guide title (`ref/brand/brand-guide.md:1`);
  - the "Visit Nikita" (Besøg Nikita) section (DD-05) and the intro line (DD-22);
  - the Figma file name;
  - the GitHub repository name (`docs/handover.md:11`);
  - the Vercel project names and URLs (`docs/handover.md:13`; stack note lines 83-84);
  - the Neon project name (D-002).
- Address, email and phone are listed in `docs/handover.md:58`. Felix marked them "already public online, so usable", but that was **for the shop's own footer** (21 Nov), not for a portfolio. Treat them as **not marked public** for this purpose.
- Town and delivery area (the draft postcode list) in `docs/process/2026-11-16-owner-interview.md:45-73`, and the town in DD-22. Together with a photo, these identify the shop.

**Commercial details**
- Prices: tier examples of about 250/350/500 kr. ±50, and the flat delivery fee of 80 kr. (`docs/process/2026-11-16-owner-interview.md:15-17`). They are labelled illustrations and placeholders, but came from the owner.
- Capacity, cut-off and closed days are placeholders, not her numbers (same file, lines 79-87).

**Personal information about the owner**
- Her working habits: works on paper, dislikes screen time, "too busy" (back-office note line 12; hifi process note line 37). This is the heart of the thesis, so ask her before publishing it, even anonymised.

**Unreleased / unbuilt**
- Checkout, payment, email, the back office, paper slips and passkey sign-in are all designed but not built.
- The shop is not live and will not be within the project. Don't present any of it as a running product.

**Assets**
- Stand-in photos in the hi-fi images: source and licence UNKNOWN (`hifi:docs/design/versions/v1/CHANGELOG.md:21`). Don't publish them without checking.
- Logo rights: "Original work by Felix, made for the shop. Rights to be confirmed in writing" (`ref/brand/brand-guide.md:171`). Showing it publicly is a question for both sides.

**Ask the client before publishing:**
1. May the shop be named, or should it stay anonymous ("a local florist")?
2. May screenshots showing the logo and her name be published?
3. May her way of working (paper, pinboard, little screen time) be described?
4. May the prices and the delivery fee be shown?
5. Is the logo agreement settled, and may Felix show the logo as his work?
6. May the staging URL be linked? (It contains her name.)

Also check whether your school allows a student project to be published while it is under assessment: **UNKNOWN**.

## 12. Unknowns

- **Figma:** the "Nikita" file's page list and every node id except `102:7661` (file not open in Figwright on 24 Nov).
- **Authorship:** who drafted `ref/Design-Rationale.md` and the playbook. The co-author trailers don't split the work.
- **Owner quotes:** no verbatim quotes. All interview material is relayed by Felix and unconfirmed in writing.
- **Client facts:**
  - real order volumes, the split between phone, Messenger and Instagram (owner question 11), Instagram insights, and the customer survey (planned in `ref/Design-Rationale.md:229-230`, no results in the records);
  - final occasions, prices, delivery postcodes, opening hours, cut-off and capacity (owner questions 1–4, 8);
  - CVR number (`docs/handover.md:59`);
  - whether the owner will buy a receipt printer (owner question 9).
- **Measurements:** Lighthouse, Core Web Vitals, bundle size, automated accessibility results. None measured.
- **Usability test results:** the test has not run.
- **Public URL:** none suitable. Whether a demo URL without the client's name will exist is not recorded.
- **Licence:** licence and source of the stand-in photos.
- **CI history:** the current CI status for the latest pushes. `gh` is not installed, so the GitHub runs could not be checked here.
- **Exam/report:** whether a written report or exam presentation is part of the deliverable (`ref/Roadmap.md:20`, still an assumption).
- **README:** the repository has no top-level README. The handover README is planned for week 6 (`ref/Roadmap.md:197`).
