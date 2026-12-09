# Decision sheet

Every key decision in the florist webshop, one line each: what we chose, why, and what we said no to. It is an index, not the record: the full entry (date, principle, evidence grade, test) is behind each number. Use it to reread before an interview or an exam, or when you can't remember why something is the way it is.

- **D-** = stack and architecture, in [decisions.md](decisions.md)
- **B** = brand, in [Design-Rationale.md](../ref/Design-Rationale.md) ("Brand decisions")
- **DD-** = design, in [design-decisions.md](design-decisions.md)
- **P1–P12** = the design principles in [Design-Rationale.md](../ref/Design-Rationale.md)

Written 6 Dec 2026. D-011's mailbox update is on `docs/mailbox-decision`, and DD-57 and DD-58 are on `feature/legal-and-help-pages`. Both reach `DevEnv` once those branches are merged.

---

## How the work is run

| # | Decision | Why | Said no to |
|---|---|---|---|
| CLAUDE.md | Felix decides every design choice; Claude proposes with evidence and marks anything unsourced as "Forslag" | A design education is judged on why; Felix must be able to argue each screen | Claude settling choices alone |
| CLAUDE.md | Explore → propose → build (OpenSpec) for every feature | The problem is understood with the person who decides before any code exists | Prompting straight to code |
| CLAUDE.md | One branch per piece of work off `DevEnv`; Claude commits, Felix pushes and merges after green CI | A human owns every merge; history stays readable | Committing to `DevEnv`, AI pushing |
| CLAUDE.md | A process note and a decision entry for everything designed or built, dead ends kept | Memory rewrites reasons; the project is judged on them | Documenting at the end |
| [DD-01](design-decisions.md) | Felix designs key screens in Figma; Claude builds them exactly (only type sizes and spacing may change) | Authorship in a design education | Claude's variant board as the design |
| [DD-15](design-decisions.md) | The rest as one hi-fi set from proven patterns (Baymard, NN/g, Polaris, competitor boards), then tests | Four weeks left; tests on the live page are better evidence than more variants | 2–3 variants per choice; Mobbin |

## Stack and architecture

| # | Decision | Why | Said no to |
|---|---|---|---|
| [D-001](decisions.md) | Next.js App Router with TypeScript for the frontend | Server rendering gives SEO and speed by default | Astro, a client-only SPA, Shopify/WooCommerce |
| [D-009](decisions.md) | A separate Fastify API owns database, rules, payment and email | The case is API-driven; schema validation; `inject()` tests | Next.js server routes, Express, NestJS |
| [D-010](decisions.md) | One repo, two npm workspaces; the frontend never touches the database | One PR per change; customer data behind one API | Two repos; backend inside the Next.js root |
| [D-002](decisions.md) | PostgreSQL with Drizzle on Neon, Frankfurt | Orders are relational; Drizzle reads like SQL; free, EU, a database branch per preview | Prisma, a document DB, Supabase |
| [D-003](decisions.md) | Vercel Hobby, two projects, functions in Frankfurt; a preview per branch | Zero cost; previews for owner review | Own server, webhotel, Render, Netlify |
| [D-013](decisions.md) | Own EU server and Simply.com rejected | The server costs money; the webhotel serves static files only | (kept as the target if she leaves Vercel) |
| [D-007](decisions.md) | Money as whole øre (integers) | Integer maths never rounds wrong | Decimal numbers |
| [D-008](decisions.md) | A missing environment variable stops the app at start-up | Fail loudly at start, not mid-checkout | Checking at first use; Zod for a handful of variables |
| [D-014](decisions.md) | One product per occasion, three tiers with their own prices; rules enforced in the database | The interview made occasions the products; rules hold even if code is wrong | Base price plus offset; categories |
| [D-006](decisions.md) | The back office lives inside the same frontend | One account, few screens; nothing extra for her to learn | A headless CMS |
| [D-004](decisions.md), [D-016](decisions.md) | Stripe hosted Checkout (MobilePay and cards); paid only on a verified webhook | Card data never touches us; one contract; test mode covers failures | Embedded Payment Element, MobilePay API directly, QuickPay |
| [D-017](decisions.md) | Payment methods chosen in Stripe's dashboard, instant ones only | She can switch methods herself; a same-day bouquet can't wait for a bank debit | A fixed list in code |
| [D-018](decisions.md) | The webhook also checks the caller is Stripe (report now, enforce later) | Defence in depth if the signing secret leaks | Skipping it; enforcing from day one |
| [D-011](decisions.md) | Email over SMTP/IMAP through a mailbox, with an outbox and retries; Felix's Gmail until the hand-over, then her own domain | The case names SMTP; mail stays in a mailbox the shop owns | An email API (D-005), Hotmail (OAuth2 only since Sep 2024), own mail server |
| [D-012](decisions.md) | Scheduled jobs and encrypted nightly backups through GitHub Actions | Vercel Hobby cron is daily; Neon free keeps 6 hours | Paid cron, an external cron service, unencrypted dumps |
| [D-015](decisions.md) | Figma connection through Figwright, pinned | No paid seat; can write to the canvas | Figma's official MCP; PDF exports (lose weights) |

## Brand

| # | Decision | Why | Said no to |
|---|---|---|---|
| B1–B3 | Felix's own logo; full circle and half moon lockups; the favicon is the leaf cropped from it | A brand from the shop (P11); fits a phone navbar | AI-drawn artwork; one lockup everywhere |
| B5 | Paper ground, Linen/Sand/Ink at 60/30/10, quiet so the flowers carry the colour | P6, owner's taste | A bright "florist" palette |
| B6–B7 | Every colour pair computed and graded; error and success only with text | WCAG AA (P9) | Judging contrast by eye |
| B8–B10 | Ancizar Serif headings, Inter body, both self-hosted and subset (76.9 KB) | Familiar reading text; speed; no visitor IP sent to Google | Ancizar Sans, system font, Google Fonts CDN |
| B11 | Only the owner's photos at launch, 4:5 | The photos are the product (P6); trust (P8) | Stock or AI images |
| B12 | Danish du-form, plain facts, calm on sympathy pages | P8, P10 | Marketing superlatives |
| [DD-50](design-decisions.md) | One type scale by role (page, section, item, lead, body, meta); a child never outranks its section | Consistency (Nielsen 4); no Frankenstein screens | Sizes chosen screen by screen |
| [DD-28](design-decisions.md) | 4/8/12-column grid and 8 px spacing steps | One system for phone, tablet, desktop | Stray values; 16 columns |
| [DD-02](design-decisions.md), [DD-10](design-decisions.md), [DD-11](design-decisions.md) | Mockup values brought into the brand: Paper not white, Ink not black, 4 px radius | One palette and one radius | The mockup's raw values |
| [DD-07](design-decisions.md), [DD-09](design-decisions.md) | Phosphor Light icons; navbar logo at the 110 px minimum | Closest to the logo's hairlines; a readable name | Regular/Thin icons; the mockup's 58 px logo |

## Storefront

| # | Decision | Why | Said no to |
|---|---|---|---|
| [DD-04](design-decisions.md), [DD-38](design-decisions.md) | The front page opens with one recommended bouquet: label, name, a button with the price | Product first (P6); one clear next step | Occasions straight away; facts first |
| [DD-56](design-decisions.md) | The hero shows that bouquet's photo; Nikita's photo when there is none | Her one choice drives the top of the page | No hero; a separate hero photo to maintain |
| [DD-13](design-decisions.md) | Top four occasions on the front page, all on `/anledninger` | Short front page; an even grid | All occasions on the front page |
| [DD-14](design-decisions.md) | Delivery fee on the occasion page as soon as a postcode is typed, not on the front page | Fall in love with the product first; never a surprise at checkout (P3, honestly in tension) | A delivery block on the front page; footer only |
| [DD-40](design-decisions.md) | The occasion page asks only what changes the bouquet; card and wishes behind links | Fewer fields (Baymard); the slip needs exactly this | Card always shown; card once per order |
| [DD-18](design-decisions.md), [DD-19](design-decisions.md) | Pickup in a one-hour slot the customer picks; delivery "during the day" with not-home instructions | Nobody waits; the owner never has to send a message | A "ready" message sent by hand; morning/afternoon windows |
| [DD-37](design-decisions.md) | Groups by proximity: 16 px inside, 48–64 px between | Gestalt proximity; no dividers needed | Lines and panels |
| [DD-24](design-decisions.md) | Supporting text in Sand, decisions in Ink | Hierarchy without removing useful text | Deleting the text; a new grey |
| [DD-12](design-decisions.md), [DD-26](design-decisions.md) | Photos reserve their size, Linen with a light wave while loading | No layout shift (CLS ≤ 0.1, P7) | Wireframe greys; plain Linen |
| [DD-27](design-decisions.md) | Sticky navbar | Basket always one tap away; older visitors lose a hiding bar | Scrolling away; hide on scroll |
| [DD-29](design-decisions.md) → [DD-31](design-decisions.md) | Tablet/desktop keep the live layout; only the hero is lower | Felix preferred the live feel; two columns and a narrow column were tried and reverted | Two columns (DD-29), a 744 px column (DD-30) |
| [DD-08](design-decisions.md), [DD-33](design-decisions.md), [DD-36](design-decisions.md) | Sand footer with 48 px tap rows, "Sikker betaling" and the payment marks; splits from tablet up | Brand bands are Sand; trust marks near payment (Baymard) | "100 % sikker betaling"; centred lists |
| [DD-05](design-decisions.md) | Photo direction per place: bouquet only, a working hand, Nikita herself | P6, P8 | People in product photos |

## Checkout

| # | Decision | Why | Said no to |
|---|---|---|---|
| P4 | Guest checkout only | Accounts add friction for a one-off gift | Customer accounts |
| [DD-39](design-decisions.md) | Delivers to the buyer unless "til en anden" is ticked | Baymard's "same as" pattern | Always asking for a second person |
| [DD-25](design-decisions.md) | Email checked three ways: typo hint, repeat field, shown before paying | The confirmation and the pickup reminder must arrive | Typo hint only (Claude's advice) |

## Back office and paper

| # | Decision | Why | Said no to |
|---|---|---|---|
| [DD-16](design-decisions.md), [DD-42](design-decisions.md) | Orders reach her on paper: an 80 mm slip that prints itself (Star CloudPRNT), a morning sheet as fallback | She works analogue; her phone is not her workplace | Managing orders on the phone; email-to-print |
| [DD-17](design-decisions.md) | The pinboard is the status: no status buttons | A slip taken down is done; nothing to tap | One-tap statuses; QR codes |
| [DD-21](design-decisions.md), [DD-51](design-decisions.md) | Phone and counter orders registered like a till, phone orders pickup-only | Every order counts against capacity and gets a slip | Payment links; a card terminal; a "+1" counter |
| [DD-23](design-decisions.md) | What changes often is hers to change: featured bouquet, sold out, closed days, prices, photos | No developer needed for daily life | Code changes for content |
| [DD-20](design-decisions.md), [DD-41](design-decisions.md) | Sign in with a passkey (Face ID); fallback password plus a code by email | Phishing-resistant, one touch (NIST) | SMS codes; authenticator app; recovery sheets |
| [DD-48](design-decisions.md) | 5-minute code; five wrong passwords pause sign-in, except on her known devices (device cookies) | Stops guessing without letting an attacker lock her out (OWASP) | Per-IP limits; a hard lock |
| [DD-43](design-decisions.md) | Limits by kind: 5 deliveries, 10 funerals a day, pickups by slot (provisional) | She drives the deliveries herself | One total; counting by address |
| [DD-44](design-decisions.md) | Her details in one record she edits; the login email guarded by Face ID and a code | Same name, address, phone everywhere (P10) | Constants in code; env variables |
| [DD-45](design-decisions.md) | Photos uploaded from her phone, shrunk first, stored in the database | In the backup, moves with the shop | Files in the repo; Blob storage; Cloudinary |
| [DD-49](design-decisions.md) | Every value in words; rows show they open; print per day | Recognition over recall (Nielsen 6) | Values that need experience to read |
| [DD-52](design-decisions.md), [DD-53](design-decisions.md) | Occasions and delivery settings as drawn; next-day orders close at 18:00 the day before | She must open before the first delivery | A lead time in hours; 16:00 or 20:00 |
| [DD-54](design-decisions.md) | Morning sheet, pickup reminder and monthly sales email built to Felix's frames | The frames existed; build what was drawn | Claude's own first version (wrong, corrected) |

## Legal and help

| # | Decision | Why | Said no to |
|---|---|---|---|
| [DD-57](design-decisions.md) | Terms and privacy as whole pages: "Det vigtigste" box, contents with jump links, facts read from her settings; the key terms repeated in the confirmation email | Read at decisive moments; the law needs the facts before purchase (P12) | Folded sections; a PDF; template text |
| [DD-58](design-decisions.md) | A help page whose questions narrow as you type, with synonyms; Nikita's phone when nothing matches | People don't know Ctrl+F, and phones don't have it | A search results page; replacing the terms |

---

## Open (6 Dec)

- **Proposals awaiting Felix:** the V0.4 Figma frames (front page, product page calendar, footer, legal and help pages). On the help page: only the first "Mest spurgt" answer open, against all four in the build. *(Approved 6 Dec and built in storefront-polish, DD-59 to DD-64.)*
- **Deferred:** several photos per bouquet, as a grid on desktop and swiping on the phone ([DD-65](design-decisions.md)); revisit after the photo day.
- **Prepayment:** say "forudbetaling" at checkout, or reserve the payment and capture it at delivery.
- **For Nikita, 7 Dec:** her login email, closed days, morning sheet 06:30 or 07:00, what she offers for a wrong bouquet, her own cancellations, approval of the legal texts, the real help questions, consent for her photo and for the portfolio case.
