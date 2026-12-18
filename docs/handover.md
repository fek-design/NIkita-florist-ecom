# Hand-over cheat sheet

Everything is built under Felix's name. When the owner takes over, each row below must be moved to her or replaced with her details. **Add a row the moment an account, key or personal detail is added to the project**, not at the end.

Status: *planned* (not created yet) · *in use* (exists, in Felix's name) · *handed over*

For her: [owner-manual.md](owner-manual.md) (Danish, how to use the back office). For whoever runs it: [runbook.md](runbook.md). Personal data and her duties as data controller: [gdpr.md](gdpr.md).

## Accounts

| Service | What it is used for | Owner now | What to do at hand-over | Status |
|---|---|---|---|---|
| GitHub | Code repository `fek-design/NIkita-florist-ecom`, CI, scheduled jobs, backups | Felix | Transfer the repository to her GitHub account or an organisation for the shop; re-add repository secrets (they do not transfer) | in use |
| Stripe | Payments (test mode) | Felix | She opens her own Stripe account with the shop's CVR and bank account; replace the Stripe keys and webhook secret in the backend's environment variables | in use (test mode) |
| Vercel | Hosting: projects `nikita-florist-ecom` (backend, root `backend/`) and `nikita-florist-frontend` (root `frontend/`), Hobby, non-commercial | Felix | Transfer both projects to her Vercel team and move to a paid plan (Hobby is non-commercial), or move to another host | in use (17 Nov) |
| Neon | PostgreSQL database `nikita-florist` (Free, Frankfurt), created through Vercel's Neon integration | Felix | Transfer the project to her Neon organisation and choose a paid plan if needed; the connection string stays the same | in use (17 Nov) |
| Mailbox (SMTP/IMAP) | Order emails out, replies and bounces in | Felix's Gmail (app password) until hand-over, D-011; not set up on production yet (5 Dec) | A mailbox on the shop's own domain; update the SMTP and IMAP variables and revoke Felix's app password | planned |

## Keys and secrets

Stored only in each service's settings, never in the repository. Every one must be regenerated or replaced under her accounts.

| Variable or secret | Where it is set | Replace with | Status |
|---|---|---|---|
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `PGHOST`, `PGHOST_UNPOOLED` and related | Set by the Neon integration in the Vercel backend project (all environments); `backend/.env.local` locally | Created again when the Neon project moves to her account | in use (17 Nov) |
| `BACKEND_URL` | Vercel frontend project; `frontend/.env.local` locally | The backend address in her Vercel team (production and staging) | in use (19 Nov), points at the staging backend |
| `SITE_URL` (not secret) | Vercel frontend project (production only); `frontend/.env.local` locally, optional | The shop's own domain once it exists, e.g. `https://…dk`; without it Vercel's production address is used | added 27 Nov; not set in Vercel yet (falls back to Vercel's address) |
| Backup encryption key (`age`) | Public half as GitHub repository secret `BACKUP_AGE_RECIPIENT` (`age1…`); private half offline with Felix (password manager), never in the repository or GitHub. Make it with `age-keygen -o backup-key.txt` | A new key pair she keeps; the old private key stays with Felix only until the last old backup has expired (14 days) | workflow ready (10 Dec, `.github/workflows/backup.yml`); key and secret to add |
| `BACKUP_DATABASE_URL` | GitHub repository secret, used only by the nightly backup | Neon's **unpooled** production connection string (pg_dump cannot run through the pooler); created again when Neon moves to her | to add with the key; until both exist the workflow warns and takes no backup |
| `JOB_SECRET` (job trigger secret) | Vercel backend project and GitHub repository secret `JOB_SECRET` (the same value; used by `.github/workflows/jobs.yml`); `backend/.env.local` locally | A new random secret (`openssl rand -hex 32`), set in both places | in use in Vercel (17 Nov); GitHub secret to add (2 Dec: the jobs workflow exists and waits for it) |
| `JOBS_URL` (not a secret, kept as one) | GitHub repository secret; the address the scheduled jobs call, e.g. `https://<shop>/api`, no trailing slash | Her shop's address once the domain moves | to add with `JOB_SECRET`; until both exist the workflow warns and calls nothing |
| `PRINTER_SECRET` (Star printer password) | Vercel backend project, and the printer's own settings page (CloudPRNT → server URL `https://<shop>/api/cloudprnt`, user any, this password); `backend/.env.local` locally | A new random secret (`openssl rand -hex 24`), then the same on the printer | not set yet: waits for the printer (model to confirm) |
| `STRIPE_SECRET_KEY` (Stripe API secret key) | `backend/.env.local` locally (test mode); Vercel backend project when checkout ships | The owner's own Stripe account: create it in her name with her CVR, then her live secret key | test key in use locally from 25 Nov (Felix's test account) |
| `STRIPE_WEBHOOK_SECRET` (Stripe webhook signing secret) | `backend/.env.local` locally; Vercel backend project | Generated by the owner's Stripe account when the webhook endpoint is added | locally in use; in Vercel not set yet. **Locally it must equal `stripe listen --print-secret`**, which changes after a new `stripe login`: with a stale value every real payment stays unpaid (found 27 Nov) |
| `STRIPE_WEBHOOK_IP_CHECK` (not a secret) | Vercel backend project; `backend/.env.local` locally | Keep: `report` until the webhook has run in production, then `enforce` (see D-018). Felix: once `STRIPE_WEBHOOK_SECRET` is set on Vercel, make a test payment, check the backend logs for `stripe webhook from an unknown address`; with none, set this to `enforce` | `report` by default |
| `FRONTEND_URL` (not a secret) | Vercel backend project; `backend/.env.local` locally | The shop's own address on her domain, so Stripe sends customers back to it | default `http://localhost:3000`; must be set in Vercel before checkout runs there |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` (SMTP password is a secret) | Vercel backend project; `backend/.env.local` locally (Mailpit, no password) | The shop's mailbox: her domain's SMTP server and its password | Mailpit locally; production: Felix's Gmail (`smtp.gmail.com`, 587, an app password) when set up, D-011 |
| `MAIL_FROM` (not a secret) | Vercel backend project; `backend/.env.local` locally | Sender name and address on emails | local placeholder; her address at hand-over |
| `OWNER_EMAIL` (retired 30 Nov) | Remove from Vercel if set | Nothing: where slips go is "Ordrer sendes til" in Butiksoplysninger (DD-44) | not read any more |
| Owner login email and password (the back office) | The `owner` table, set with `npm run owner:create -w backend` (hidden prompts) | Her own email and a password she chooses; she adds Face ID after the first sign-in. She should turn on two-step login on her Hotmail (DD-41) | **Felix's until hand-over** (locally `ejer@localhost`); switch to hers in Butiksoplysninger → Skift login-e-mail, or run `owner:create` against the production database. A forgotten password is reset the same way; there is no reset link (DD-55) |
| Her passkeys (Face ID) | The `passkeys` table; tied to the shop's domain | Added again by her on her own domain after it moves from `…vercel.app` (the email code works meanwhile) | none yet |

## Platform ties

Two ways to go live: keep Vercel and Neon and move them to her accounts (the normal path), or move to another host. The code is standard Node.js, Next.js and Postgres, configured only by environment variables, so both work. These are the only places that know about Vercel or Neon (checked 19 Nov 2026):

| Piece | What it does | If staying on Vercel and Neon | If moving to another host |
|---|---|---|---|
| `frontend/vercel.json`, `backend/vercel.json` | Functions in Frankfurt; backend build command | Nothing | Ignored by other hosts; delete or keep |
| `backend/src/db/deploy.ts` (`npm run build:vercel`) | Migrates on every deploy; seeds previews only. Reads `VERCEL` and `VERCEL_ENV` | Nothing | Does nothing off Vercel. Run `npm run db:migrate -w backend` as the new host's release step instead |
| `backend/src/server.ts` | Starts the API; on Vercel the platform handles `listen()` | Nothing | Runs as an ordinary Node server: `npm run build -w backend` then `npm run start -w backend`, port from `PORT` |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | Set by the Neon integration in the backend project | Created again when the Neon project moves to her | Any Postgres 17 connection string; `UNPOOLED` is optional (falls back to `DATABASE_URL`) |
| `prepare: false` in `backend/src/db/index.ts` | Needed behind Neon's connection pooler | Nothing | Harmless elsewhere; can stay |
| `BACKEND_URL` in the frontend project | Points at the backend address, today the `…-fekdesign.vercel.app` staging address | Change to the backend address in her team | Change to the new backend address; rebuild the frontend |
| `Cache-Control: s-maxage` on catalogue routes | Lets Vercel's edge cache public answers for 60 s | Nothing | Other CDNs read the same header; without a CDN it does nothing |
| GitHub Actions | CI, later the scheduled jobs and backups | Repository transferred with its workflows; secrets re-entered | Same |

Not done yet, planned for week 6: a rehearsal of the transfer (moving one project to a second Vercel account and pointing the frontend at it). The runbook exists since 10 Dec: [runbook.md](runbook.md) (deploy, roll back, symptoms, backup and restore).

## Brand assets

| Asset | Owner now | What to do at hand-over | Status |
|---|---|---|---|
| Logo artwork (`ref/brand/Logo.svg` and its exports) | Nikita's own logo, cleaned up by Felix and made legal to use (Felix, 18 Dec); the visual identity around it is Felix's work for the shop | Confirm in writing that the shop may use and change it freely | in use |
| Fonts (Ancizar Serif, Inter) | Open licence (SIL OFL 1.1) | Nothing: the licence travels with the files | in use |
| Product and shop photos (her bouquets, shelf, doorway) | Nikita: she or Felix takes them of her work and her shop; the cutouts and template edits are Felix's work for the shop | Confirm in writing that the shop owns the photos and may use them anywhere, and that Felix may show them in his portfolio and report. Agree how the cutout service continues after hand-over (who sends what, how fast, and whether it is paid) | first test batch 8–9 Dec (drafts in Figma); one test cutout, the SKABELON template, is the stand-in bouquet on branch `fix/about-photo` (18 Dec). The cutouts of her photos are done after the hand-in (18 Dec), before launch (Felix, 17 Dec) |
| Product-photo template (Figma "SKABELON · Produktfoto 1600×2000", hi-fi page, section V0.6) | Felix's Figma account | Keep with Felix while he does the cutouts; export a copy for her if she or someone else takes them over | made 8 Dec |

## Personal details in the shop

Details that must show the shop's real information, not Felix's or placeholders (CLAUDE.md override 1).

| Detail | Where it appears | Status |
|---|---|---|
| Shop name **Nikita Nielsen**, address **Tuse Byvej 94, 4300 Tuse**, email **Nikita_nielsen@hotmail.com**, phone **+45 28 25 74 13**, Facebook | Footer, legal pages, structured data, order emails | known; already public online, so usable (Felix, 21 Nov) |
| CVR number | Footer, legal pages, invoices | **missing**: ask the owner; required by Danish e-commerce law before launch |
| Sender name and address on emails | Backend email settings (`MAIL_FROM`) | placeholder `Nikita Nielsen <ordre@localhost>` locally (25 Nov); her own at hand-over |
| Delivery postcodes, cut-off, capacity, prices | Admin settings (placeholders now, see interview note) | not added yet |
