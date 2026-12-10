# Runbook

What to do when something needs doing or goes wrong in the running shop. For who owns which account and secret, see [handover.md](handover.md); for why things are built this way, [decisions.md](decisions.md).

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
