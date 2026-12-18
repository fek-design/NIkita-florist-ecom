# Runbook

What to do when something needs doing or goes wrong in the running shop. For who owns which account and secret, see [handover.md](handover.md); for why things are built this way, [decisions.md](decisions.md).

## Where things run

| Piece | Where | Address |
|---|---|---|
| Shop (Next.js) | Vercel project "frontend", functions in Frankfurt | `main` → production; `DevEnv` → staging; every branch → a preview |
| API (Fastify) | Vercel project "backend", Frankfurt | Reached by browsers only through the shop's `/api/*` rewrite |
| Database | Neon, Frankfurt | `DATABASE_URL` in the backend project |
| Scheduled jobs | GitHub Actions, `.github/workflows/jobs.yml` | Every 15 min (expire unpaid orders, retry emails) and about 06:30 (morning: reminders, morning sheet, sold out cleared, monthly sales, retention) |
| Backups | GitHub Actions, `.github/workflows/backup.yml` | Nightly, 14 days |
| Email | SMTP (D-011) | `SMTP_*` in the backend project |

Health check: `GET <shop>/api/health` answers 200 when the API and the database are up. The shop's `/status` page shows the same for a person.

## Deploy

1. Work is merged into `DevEnv` through a pull request with green CI; Vercel deploys staging by itself.
2. Check staging: front page, an occasion, the cart, a test payment (test mode), the back office.
3. Release: merge `DevEnv` into `main` and tag it (`v1.0`, `v1.1`, …). Vercel deploys production.

**Migrations run on every backend deploy** (`npm run build:vercel` → `backend/src/db/deploy.ts`). A migration that fails stops the deploy, and the previous version stays live. Migrations only add; a column is never dropped in the same release that stops using it.

## Roll back

- **Code:** Vercel → the project → Deployments → the last good one → "Promote to Production" (instant). Do it for the frontend and backend separately if both changed. Then revert the merge in git, so the next deploy does not bring the fault back.
- **Database:** migrations are not rolled back. If data was damaged, restore (below). For "this morning", use Neon's own restore first.

## When something is wrong

| Symptom | Look first | Usually |
|---|---|---|
| Every page or API call answers a bare 500 | Vercel → backend → Logs | A missing environment variable: the backend refuses to start without `DATABASE_URL` and `JOB_SECRET` (D-008), and on Vercel a start-up crash shows only as a generic 500. Compare the project's variables with [handover.md](handover.md) |
| The shop shows "Foto kommer" and no prices | `/api/health` | The backend or the database is down, or `BACKEND_URL` in the frontend points to the wrong place |
| Paid orders stay "pending" | Stripe → Developers → Webhooks → the endpoint's recent deliveries | `STRIPE_WEBHOOK_SECRET` does not match the endpoint's signing secret; or the IP check refuses Stripe (`STRIPE_WEBHOOK_IP_CHECK`, see D-018). Fix, then "Resend" the failed events in Stripe |
| No order emails | Actions → "Scheduled jobs" runs; the `email_outbox` table (`status = 'failed'`, `last_error`) | SMTP password changed or revoked. Failed emails are retried for 48 hours, five tries |
| No reminders, sold out not cleared in the morning | Actions → "Scheduled jobs" | `JOB_SECRET` or `JOBS_URL` missing or different from the backend's |
| Checkout answers "Betalingen kan ikke startes lige nu" for everyone | Backend logs for `checkout: rate limit` | If all customers share one address there (see [process/2026-12-10-hardening.md](process/2026-12-10-hardening.md) §1), raise `CHECKOUT_LIMIT` or key on another header |
| The owner cannot sign in | — | Codes go to the login email; a forgotten password is reset with `npm run owner:create -w backend` against the production database (DD-55) |

## Backup and restore

**What runs.** Every night at 01:15 UTC, `.github/workflows/backup.yml` dumps the production database with `pg_dump` (custom format), encrypts it with `age` to the public key in `BACKUP_AGE_RECIPIENT`, and keeps it as a workflow artifact for 14 days (D-012). Nothing readable leaves the runner. If either secret is missing, the run warns and takes no backup, so check the Actions tab for a green run with an artifact.

**Check it works.** Actions → "Nightly backup" → the latest run should be green and list one artifact named `florist-<date>.dump.age`. "Run workflow" starts one by hand.

**Restore** (needs the private key, which only the key holder has):

1. Download the artifact from the run and unzip it (GitHub wraps artifacts in a zip).
2. Install the tools: `brew install age libpq` (macOS) or `apt install age postgresql-client-17`.
3. Restore into a **new** database first, never straight over production:
   ```sh
   createdb "$TARGET_URL"   # or create an empty Neon branch and use its URL
   age --decrypt -i backup-key.txt florist-<date>.dump.age \
     | pg_restore --no-owner --no-privileges -d "$TARGET_URL"
   ```
4. Check it: count the rows in `orders`, `order_lines` and `occasions`, and open the latest order you expect to see.
5. Only then point the backend at it (change `DATABASE_URL` in the Vercel backend project and redeploy), or copy the rows you need back.

**Rehearsed** on 10 Dec 2026 against the local database: the same dump command, encrypted with a throwaway key, decrypted and restored into a fresh database. Row counts matched exactly (7 occasions, 142 orders, 143 order lines, 1 photo, 19 migrations). See [process/2026-12-10-hardening.md](process/2026-12-10-hardening.md). A rehearsal against a real production backup is still to do once the secrets are set.

**Neon's own restore** covers the last 6 hours on the free plan (Neon console → Branches → Restore). Use it for "something went wrong this morning"; use the nightly backup for anything older.

## Email on production (first setup)

Until the hand-over, production sends through Felix's Gmail (D-011, 5 Dec). Customer emails carry **Reply-To: the shop's email** from Butiksoplysninger, so a customer who replies reaches Nikita, not the Gmail that sent it.

1. Google account → Security → 2-Step Verification on → App passwords → create one named "Nikita webshop". Copy the 16 characters.
2. Vercel, backend project → Settings → Environment Variables (Production), then redeploy:
   - `SMTP_HOST` = `smtp.gmail.com`, `SMTP_PORT` = `587`
   - `SMTP_USER` = the Gmail address, `SMTP_PASS` = the app password
   - `MAIL_FROM` = `Nikita Nielsen <the same Gmail address>` (Gmail replaces any other sender address with the account's own)
3. GitHub → Settings → Secrets → Actions: `JOB_SECRET` (the same value as in Vercel) and `JOBS_URL` (`https://<frontend address>/api`). Without them nothing is retried and no pickup reminders go out. Run "Scheduled jobs" once by hand (Actions → Run workflow).
4. In the back office, Butiksoplysninger: check "Ordrer sendes til" (where the slips go) and the shop email (the reply address).
5. Test: one test order with the Stripe test card to your own email address. Expect the confirmation (check its Reply-To) and the slip within a minute. Then look at `email_outbox`: every row `sent`.
6. If it lands in spam: mark it "not spam" once; a Gmail sender with a Hotmail reply address is fine for a preview, and the domain mailbox at hand-over fixes the sender for good (SPF and DKIM on her own domain).

At the hand-over: a mailbox on her domain, the five `SMTP_*`/`MAIL_FROM` values changed, and Felix's app password revoked (handover.md).

## A preview deploy fails: Neon is out of branches

**Sign:** the Vercel check on a pull request fails, and the build log says Neon could not create a branch (seen twice, the last time on 16 Dec). Each preview deploy gets its own Neon database branch, and the free plan has a fixed number of branches.

1. Neon console → the project → **Branches**. Delete the preview branches of pull requests that are merged or closed (named after the Git branch). Never delete `main` (production) or the staging branch.
2. Vercel → the failed deployment → **Redeploy**, for both projects (`nikita-florist-ecom` and `nikita-florist-frontend`). An empty commit does not work: Vercel skips a build when no file in that app changed ("Skipped - Not affected", 16 Dec).
3. To stop it happening again: in the Neon integration's settings in Vercel, check whether obsolete branches are deleted automatically when a preview deployment is removed, and turn it on if it is offered.
