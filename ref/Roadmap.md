# Roadmap: Florist E-commerce Solution

**Period:** 10 Nov – 18 Dec 2026 (6 weeks; hand-in 18 Dec, moved from about 20 Dec)
**Source:** [Case Synopsis - Felix.md](Case%20Synopsis%20-%20Felix.md)

## Goal

Move a local florist from social-media-only sales to an API-driven full-stack webshop that handles the whole customer flow without manual steps: browse, order, pay, confirm, fulfil.

**Done means:** a real customer can order and pay for a bouquet on a phone, receives a confirmation email automatically, and the florist sees the order in an admin view and can process it. The site is fast, findable, secure and GDPR-compliant.

## Assumptions to confirm in week 1

These are not stated in the synopsis. Each one changes the plan if it is wrong.

| # | Assumption | If wrong |
|---|---|---|
| 1 | Hand-in is 18 Dec 2026 (was around 20 Dec) | Shift week 6 |
| 2 | The florist is a real business that will actually go live | **Answered 16 Nov: not live within the project.** Deliver a finished package she can take into use later. Production payment and domain work are dropped from week 6; a go-live guide is added ([interview notes](../docs/process/2026-11-16-owner-interview.md)) |
| 3 | A written report or exam presentation is part of the deliverable | If not, the documentation track shrinks to handover docs |
| 4 | Delivery is local (own delivery + pickup in store), not national shipping | **Confirmed 16 Nov:** town area, flat 80 kr. Postcode list still to come |
| 5 | Catalog is small (roughly 20–60 products) | **Confirmed 16 Nov:** one product per occasion, each in budget tiers (about 250/350/500 kr., ±50 per occasion) |

## Scope

**In scope**

- Storefront: catalog, product page, cart, checkout
- Florist-specific ordering: delivery date, delivery or pickup, recipient different from buyer, card message, order cut-off time
- Payment through a third-party provider (hosted fields, no card data on our server)
- Transactional email: order confirmation to the customer, new-order notice to the florist
- Admin: products, stock/availability, orders and order status
- SEO and GEO, web performance, security, GDPR

**Out of scope for the 6 weeks**

- Customer accounts and login (guest checkout only)
- Subscriptions, gift cards, discount codes
- Multi-language, accounting integration, national carrier integration
- Marketing email and newsletter

## Decisions to lock in week 1

Recommendations are a starting point, not a final choice.

| Decision | Recommendation | Why | Check before committing |
|---|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Server rendering gives SEO and performance by default; API routes keep one codebase | — |
| Database | PostgreSQL in an EU region, with a typed ORM | Relational fit for orders; EU region simplifies GDPR | Provider's data processing agreement |
| Payment | Stripe, or a Danish gateway (Quickpay, Frisbii) | Hosted fields keep PCI scope minimal | MobilePay and Dankort support, fees, payout time. Danish customers expect MobilePay |
| Email | Transactional API provider (Postmark, Resend or similar) | Deliverability and logs beat a raw SMTP relay | EU data handling, sending-domain setup |
| Hosting | Managed platform with EU region and preview deploys | Preview URL per change makes review and owner feedback fast | Where function and log data is stored |
| Admin | Custom minimal admin inside the same app | Avoids running a separate CMS for a small catalog | Revisit if the owner needs rich content editing |

## How we work: AI-driven, no slop

AI writes most of the code and drafts. A human owns every decision and every merge.

1. **Spec before code.** Each feature starts with a short written spec: what it does, acceptance criteria, edge cases. AI implements against the spec, not against a vague prompt.
2. **Small vertical slices.** One feature per branch, working end to end. No large generated dumps.
3. **Every diff is read.** Nothing merges that Felix cannot explain line by line. This also matters for the exam.
4. **Tests are the gate.** Order, price and payment logic have automated tests. Checkout has an end-to-end test. CI must be green to merge.
5. **Verify in the running app.** A feature is done when it has been clicked through on a phone-sized screen, not when the code compiles.
6. **Real content only.** Product photos, prices, descriptions and the shop's story come from the florist. AI may edit and structure text; it does not invent products, reviews, claims or imagery.
7. **Measured, not asserted.** Performance, accessibility, SEO and security claims are backed by a tool result or a test, recorded with a date.
8. **Dependencies are chosen, not accumulated.** Each new package needs a reason. Prefer the platform.
9. **Decision log.** Each significant choice gets three lines: what, why, what was rejected. This becomes report material.
10. **AI use is documented.** Note where AI was used and how the output was verified, so the process can be accounted for academically.

## Timeline

| Week | Dates | Theme | Milestone |
|---|---|---|---|
| 1 | 10–15 Nov | Discovery and foundation | Scope signed off, skeleton deployed |
| 2 | 16–22 Nov | Storefront and catalog | Products browsable, cart works |
| 3 | 23–29 Nov | Checkout and payment | Test-mode order paid end to end |
| 4 | 30 Nov – 6 Dec | Automation and admin | Order flow runs with no manual steps |
| 5 | 7–13 Dec | Hardening | Security, GDPR, performance and SEO verified |
| 6 | 14–18 Dec | Launch and handover | Live (or demo-ready), documented, handed in |

Feature freeze is the end of week 4. Weeks 5 and 6 add no new features.

### Compressed schedule (decided 27 Nov)

Felix moved the wrap-up to **about 10 December**, ten days earlier than the table above, which stays as the original plan. Nothing in scope is dropped ("we are making good progress"); the weeks are squeezed, and only work that is **more of the same** is reduced, never a kind of work. Examples: photographing one bouquet in three sizes (plus a bårebuket and a cover) instead of every occasion in every size; one shared description pattern instead of a text per occasion; three usability test persons rather than five if three already show the same top issues.

| Dates | Work | Milestone |
|---|---|---|
| 27 Nov | Week 3 closed: test-mode order paid end to end, declined and abandoned leave no paid order | Done |
| 28–29 Nov | Change `occasion-page-choices`: card (20 kr.) and wishes per bouquet, town or postcode | Occasion page asks only what changes the bouquet |
| 30 Nov – 3 Dec | Week 4: back office (explore first) and the automation: login, orders with status and the printable slip, the till for phone orders, occasions, prices, sold out, closed days, capacity (incl. a funeral limit), the featured bouquet, sales report, printing on arrival; expiry and email-retry jobs | **Feature freeze 3 Dec**: the order flow runs with no manual step |
| 4 Dec | Usability test with test persons, fix the top issues; legal pages (terms, privacy) | Findings logged, v3 frozen |
| 5–6 Dec | Week 5 hardening: security headers, rate limits, webhook IP check enforced, backups, GDPR data map, Lighthouse, accessibility, SEO checks | Every claim has a dated result |
| 7 Dec | Photo day at the shop (10:00); the owner chooses between two background swatches. Questions for her (Felix, 4 Dec): her login email, which days are closed (and whether that should be dynamic), the morning sheet at 06:30 or 07:00. Added 5 Dec (legal-and-help-pages): what she offers when a bouquet is wrong, what happens when nobody is home and no choice was made, her own cancellations, approval of the legal texts (then set "Gælder fra"), the real questions customers ask (for the help page), consent for the Nikita photo and for the portfolio case | Real photos taken; answers logged |
| 8 Dec | Photos and real content in, stand-ins out, palette settled | No stand-ins left |
| 9 Dec | Hand-over (manual, `docs/handover.md`, transfer rehearsal, runbook), report material, release `v1.0` to `main` | Tagged release |
| 10 Dec | Buffer; wrap-up | Handed in |

Skill checkup for hardening moves with it, to 5 Dec.

**Carried over from closed changes (2 Dec).** Before the merge into `DevEnv`, the finished OpenSpec changes were closed and archived. What was still open in them moved here, so nothing is lost:

| From | What | Who | When |
|---|---|---|---|
| checkout-payment 1.2 | `env.ts` refuses to start without the Stripe keys, once both are in Vercel | Claude, with Felix adding the webhook secret | merge and deploy |
| checkout-payment 4.5 | Stripe dashboard: only instant methods (MobilePay, cards, Apple Pay, Google Pay); two-factor sign-in | Felix | before the live-site test |
| checkout-payment 6.3 | End-to-end tests in CI (Docker, seed, Stripe test keys as secrets) | Claude | hardening, 5–6 Dec |
| storefront 6.3 | Preview deploy checked; mobile Lighthouse baseline with date and scores | Claude | hardening, 5–6 Dec |
| hifi-design 4.1 | 44 px targets and contrast pairs checked on the live pages | Claude | hardening (accessibility pass) |
| storefront 6.3b | Annotated screenshots of the storefront screens | Claude, for Felix | report material, 9 Dec |
| hifi-design 5.8 | Add-ons (chocolate): one-tap on B8a and on the occasion page; 14-day withdrawal for non-perishables (P12) | its own change | **parked 10 Dec** under "Future implementations" below |
| storefront-polish 3.4 | VoiceOver spot check of the calendar: a closed day and today (names already checked in the accessibility tree, 10 Dec) | Felix | before the usability test |
| owner-back-office 10.1 | One manual run of the scheduled jobs | Felix sets `JOB_SECRET` and `JOBS_URL` on GitHub | merge and deploy |

**Future implementations (after the deadline).** Parked on purpose, with what is already known, so they can be picked up after the hand-over without redoing the research:

| What | What is known | Parked |
|---|---|---|
| Add-ons ("upsells"): two kinds of Aalborg chocolate (100 and 120 kr., owner interview 27 Nov) | Felix, 10 Dec: offered between the occasion page and the cart (the "Lagt i kurven" sheet) or in the cart, as photo cards so the pictures sell; both kinds managed in the back office (name, price, photo, on/off, sold out); one tap on the till (DD-22, Forslag 4). Chocolate keeps the 14-day right of withdrawal (P12), so the terms get a sentence. Needs the box photos | Felix, 10 Dec: "outside the scope of the deadline" |
| Marquee | From the photo-direction explore | Idea list |

**Skill checkups** (the gate process in [CLAUDE.md, Skill policy](../CLAUDE.md), at phase boundaries only):
- 10 Nov: design phase, first checkup (change `prepare-design-workflow`)
- 16 Nov: build (start of week 2)
- 23 Nov: checkout and payment (start of week 3)
- 7 Dec: hardening (start of week 5)

---

### Week 1: Discovery and foundation (10–15 Nov)

Week 1 starts on a Tuesday, so it is short.

- Interview the florist: current order flow on social media, pain points, product range, prices, delivery area and fees, opening hours, cut-off times, peak days, who handles orders
- Collect assets: logo, photos, product list, CVR number, contact details
- Confirm the assumptions and lock the decisions above
- Map the customer flow and the florist's order-handling flow, current and target
- Data model: product, variant (size), order, order line, delivery, customer details
- Wireframes for the five key screens: home, category, product, cart, checkout
- Repo setup: project scaffold, linting, formatting, test runner, CI, preview deploys, environment handling, project instructions file for AI sessions
- Open accounts: hosting, database, payment (test mode), email

**Exit criteria:** owner has approved scope and wireframes. An empty app deploys automatically from `main`. Data model is migrated to the database.

### Week 2: Storefront and catalog (16–22 Nov)

- Design system: colours, typography, spacing, buttons, form fields, product card. Mobile first
- Home, category and product pages, server-rendered
- Image pipeline: responsive sizes, modern formats, lazy loading, defined dimensions
- Cart: add, change quantity, remove, persists across reload
- Admin: login for the florist, create/edit/hide products, upload images, mark sold out
- SEO built in from the start: semantic HTML, titles and meta descriptions, clean URLs, sitemap, robots.txt, `Product` and `Florist` structured data
- Enter the first 10 real products

**Exit criteria:** the owner can add a product in the admin and see it on the site. A visitor can browse and fill a cart on a phone. Lighthouse baseline recorded.

### Week 3: Checkout and payment (23–29 Nov)

The highest-risk week. Start with payment integration on day one.

- Checkout form: buyer details, recipient details, delivery or pickup, delivery date picker respecting cut-off time and closed days, postal-code delivery zone and fee, card message
- Server-side validation of everything. Prices and totals are calculated on the server, never trusted from the client
- Payment provider integration with hosted fields or hosted checkout
- Webhook handler: signature verification, idempotency, order marked paid only on confirmed webhook
- Order state machine: pending, paid, in progress, ready, delivered, cancelled, refunded
- Failure paths: declined card, abandoned payment, duplicate submit, sold out during checkout
- Terms acceptance and legal pages linked from checkout
- Tests: unit tests for price and delivery rules, end-to-end test for a full purchase

**Exit criteria:** a test-mode order goes from cart to "paid" in the database with correct totals. Declined and abandoned payments leave no paid order. Checkout end-to-end test runs in CI.

### Week 4: Automation and admin (30 Nov – 6 Dec)

- Order confirmation email to the customer: items, delivery date, total incl. VAT, shop contact details
- New-order notification to the florist
- Status emails where useful (ready for pickup, out for delivery)
- Sending domain authenticated: SPF, DKIM, DMARC
- Email sending is queued and retried, so a provider outage does not lose a confirmation. The retries run from a GitHub Actions schedule calling the backend's protected `POST /jobs/<name>` (decision D-012; moved here from `stack-and-scaffold` on 19 Nov)
- Admin order view: today's and upcoming orders sorted by delivery date, status changes, printable order slip with card message
- Stock and availability: sold-out handling, daily capacity limit per delivery date if the owner wants it
- Refund and cancellation flow from admin
- Owner walkthrough of the full flow on the preview site. Collect feedback

**Exit criteria:** an order placed on the site reaches the florist and confirms to the customer with no manual step. The owner has processed a test order alone. **Feature freeze.**

### Week 5: Hardening (7–13 Dec)

**Status 10 Dec** ([process note](../docs/process/2026-12-10-hardening.md), dated results there): OWASP review of the admin routes done (guard moved before body parsing, every route tested for 401); headers checked; checkout rate-limited (login already was; there is no contact endpoint); history scanned (one reviewed false positive), scan in CI; backup workflow built and a restore rehearsed locally; Lighthouse accessibility 100 and layout shift 0 on home, product, cart, checkout; axe 0 violations on 11 pages; WebKit and Firefox pass the e2e suite (one Safari bug found and fixed). Waiting on Felix: backup secrets and a real restore, webhook IP check to `enforce` after production logs, LCP on the live preview, two-factor on Stripe.

**Security**

- Review against OWASP Top 10: access control on admin routes, injection, input validation, session handling
- Security headers: CSP, HSTS, frame and referrer policy
- Rate limiting on checkout, login and contact endpoints
- Secrets only in environment config. Repo history scanned for leaks
- Dependency audit. Admin login protected with strong auth (two-factor if the provider allows)
- Database backups configured and a restore tested once: nightly `pg_dump` from GitHub Actions, encrypted with `age` before upload, kept 14 days (decision D-012; moved here from `stack-and-scaffold` on 19 Nov)

**GDPR and Danish e-commerce rules**

- Data map: what personal data is collected, why, where it is stored, for how long
- Data processing agreements in place with hosting, database, payment and email providers (Vercel, Neon, Stripe, GitHub, the mailbox), with the US providers recorded as third-country transfers
- Privacy policy and cookie policy. Consent banner only if non-essential cookies are used. Aim for none
- Retention rule: order data kept as required by bookkeeping law, everything else deleted or anonymised on schedule
- Procedure for access and deletion requests
- Terms of sale: prices incl. VAT, delivery terms, complaint rights, CVR and contact details. State clearly that the right of withdrawal does not apply to perishable goods such as fresh flowers
- Have the legal texts checked by the owner. They are the data controller

**Performance**

- Core Web Vitals within "good" thresholds on mobile for home, product and checkout
- Image, font and JavaScript budget reviewed. Caching strategy set

**SEO and GEO**

- Unique titles, descriptions and structured data validated on all page types
- Local SEO: consistent name, address and phone. Google Business Profile linked to the site
- Content AI search can quote: clear factual pages on delivery area, prices, opening hours, occasions and a real FAQ, all server-rendered
- AI crawlers allowed in robots.txt. `llms.txt` added as a low-cost experiment, its effect is unproven
- Search Console set up and sitemap submitted

**Quality**

- Accessibility pass to WCAG 2.1 AA: keyboard, contrast, form labels, error messages
- Usability test with 3–5 people ordering on a phone against the local build, so Felix sees the screen while they think aloud (changed 27 Nov from "on their own phone": a deployed test cannot be watched). Customer flow only; the owner tests her own side (back office, slip) separately. Fix the top issues
- Cross-browser check: iOS Safari, Android Chrome, desktop
- **Live-site test (Felix, 2 Dec)**, once the site is deployed, in addition to the local usability test: one run with a real person ordering on the live address, and one agentic run (an agent going through the same tasks on the live site). Real use catches what local tests miss (the real domain, email delivery, payment, phone and network). Findings logged like the usability test's

**Exit criteria:** every claim in the synopsis (performance, SEO/GEO, security, GDPR) has a dated, recorded result behind it. No open critical or high issues.

### Week 6: Launch and handover (14–18 Dec)

- Full real catalog and content entered and proofread by the owner. **Content is built last** (decided 27 Nov): photos, texts and real prices stay marked placeholders until here, and the photo plan is Felix's to make (the brand guide's photo rules apply)
- Production payment account live. One real low-value purchase and refund completed
- Domain, DNS and HTTPS. Redirects and links from the shop's social profiles
- Monitoring: error tracking, uptime check, alert on failed webhooks and failed emails
- Soft launch to existing social media followers
- Rehearse the transfer once: move a project to a second Vercel account and a Neon project to a second organisation, point the frontend at it, and fix whatever the rehearsal finds (`docs/handover.md`, section "Platform ties")
- Handover: short owner manual (add a product, handle an order, refund), credentials transferred to the owner's own accounts using `docs/handover.md`, technical README and `docs/runbook.md` (accounts, deploys, rollback, backup and restore; note that a start-up crash on Vercel shows as a generic 500, so check the environment variables first)
- Report and presentation finalised from the decision log and recorded results (Felix, 2 Dec: explain the foundations in depth, not only the choices; checklist in `docs/report-notes.md`)
- Final two days are buffer. No changes to production other than fixes

**Launch timing risk:** this week falls in the Christmas peak. If the owner does not want a new system during their busiest days, run a limited soft launch (pickup only, or a small product selection) and move full launch to early January. Decide this in week 1.

**Exit criteria:** real or demo order completed in production. Owner can run the shop without Felix. Deliverables handed in.

---

## Running tracks (every week)

- **Owner check-in:** fixed weekly slot, show the preview site, get a decision on open questions
- **Documentation:** update the decision log and save evidence (screenshots, test results, measurements) as it is produced, not in week 6
- **Friday review:** compare against the week's exit criteria. If a week slips, cut scope from the list below instead of pushing into weeks 5 and 6

## If time runs short, cut in this order

1. Status emails beyond the order confirmation
2. Daily capacity limits
3. Refund from admin (do it in the payment provider's dashboard instead)
4. `llms.txt` and extra GEO content pages
5. Printable order slip

Never cut: server-side price validation, webhook verification, order confirmation email, legal pages, backups.

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Payment provider approval takes longer than expected | No live payments at launch | Apply in week 1 with the owner's CVR and bank details |
| Owner is slow to deliver photos, prices and texts | Empty shop at hand-in | 27 Nov: content moved to week 6 on purpose, with marked placeholders until then. Prices and numbers asked in the owner interview of 27 Nov; the photo plan settled by Felix in week 5 at the latest, so week 6 is entering, not producing |
| Scope creep from owner wishes | Core flow unfinished | Out-of-scope list agreed in week 1, new wishes go to a "later" list |
| AI-generated code that is not understood | Bugs in payment logic, weak exam defence | Working rules 3 and 4, plus extra manual review of checkout and webhook code |
| Emails land in spam | Customers think the order failed | Authenticated sending domain in week 4, test against major mailbox providers |
| Launch collides with Christmas peak | Owner overloaded, bad first impression | Soft-launch decision made in week 1 |
| Legal texts are wrong | Liability for the owner | Use recognised Danish templates as a base, owner reviews and approves |
