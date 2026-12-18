# Design: monitoring-alerts

Process note: `docs/process/YYYY-MM-DD-monitoring-alerts.md` (written during the build, linked here when it exists).

## Context

See proposal.md for the why. What exists:
- `.github/workflows/jobs.yml` runs every 15 minutes (`expire-orders retry-emails`) and at 05:30 UTC (`morning`). It calls `POST /jobs/:name` with `JOB_SECRET` via `curl --fail-with-body`, so a non-2xx answer fails the run, and GitHub emails the repo owner.
- `GET /health` is public and says only whether the database answers (`backend/src/lib/health.ts`). It must stay that small: it is public.
- `email_outbox` keeps every order email with `status`, `attempts` and `created_at`. `retryEmails` gives up after five tries or 48 hours (`backend/src/jobs/scheduled.ts`).
- `print_jobs` has `created_at` and `printed_at`. `shop_settings.printer_seen_at` holds the printer's last poll, and `printerConnected` treats five minutes as connected (`backend/src/print/cloudprnt.ts`).
- `shop_settings.opening_hours` holds the shop's hours per weekday. The monthly sales email already goes through the admin mailer to the owner.
- `owner.login_email` is the back-office email.

## Goals / Non-Goals

**Goals:** find the three problems in the proposal within one 15-minute run; one email per problem; a notice in the back office; no new services, secrets or environment variables.

**Non-Goals:** checks from outside the hosting (if the whole backend is down, the failed run is the signal); error tracking; reconciling Stripe with the orders (Stripe's webhook-failure emails cover a broken webhook).

## Decisions

**1. A new job, `check`, last in the 15-minute run.**
`jobs.yml` runs `expire-orders retry-emails check`. `check` comes last so the retry has already had its go and the earlier jobs always run. It answers 200 with `{ problems: [] }` when all is well, and 503 with the open problem kinds when not. The 503 fails the run, which is how the repo owner hears about it.
- *Rejected:* adding the checks to `GET /health`. It is public, and the counts would tell anyone how the shop is doing. It also has no secret, so anyone could trigger the alert emails.
- *Rejected:* a separate workflow. It would be one more schedule to pause and one more thing to explain at the hand-over.

**2. Problems are stored, so each one is emailed once.**
A table `shop_problems`: `id`, `kind` (enum `emails_unsent`, `slips_waiting`), `opened_at`, `notified_at`, `solved_at`, `detail` (jsonb: count and oldest time). A partial unique index allows only one open row per kind. On each check:
- found and no open row → insert, then email;
- found and open → update `detail`, no email;
- not found and open → set `solved_at`, send the "løst" email.

If sending fails, `notified_at` stays empty and the next check tries again. That is the same retry as the outbox's, without the outbox, whose rows belong to an order.
- *Rejected:* checking without memory and emailing on every run: four emails an hour for one problem teaches the owner to ignore them.
- *Rejected:* flags in `shop_settings`: they keep no history, and the history shows Felix and Nikita how often something went wrong.

**3. Thresholds** (*opinion*, Felix may change them):
- **Emails:** an outbox row still `pending` or `failed` 30 minutes after it was created. The retry runs every 15 minutes, so that is at least two failed tries.
- **Slips:** a print job not printed 15 minutes after it was queued, only when a printer is set up (`PRINTER_SECRET`), and only during opening hours. A slip queued at night for a printer that is switched off is normal. At opening time the clock starts from the opening, not from the order.
- **Schedule stopped:** no recorded run for 45 minutes, which is three missed runs. GitHub often starts scheduled runs some minutes late (noted in `jobs.yml`).

**4. Every authorised job call records the time.**
`shop_settings.jobs_ran_at`, set by any authorised `POST /jobs/*`. The check cannot report that it did not run, so the back office reads this time instead. It is the only way to notice that GitHub has paused the schedule.

**5. The email goes to the back-office email.**
`owner.login_email`, through the admin mailer, in Danish. For example, the subject "Webshoppen: 2 ordre-e-mails er ikke sendt"; the body says what it means for customers, what to do first (check the email settings in the runbook), and a link to the back office. Counts and times only.
- *Rejected:* `shop_details.email`. That is the public contact address and may be shared. Felix chose the back-office email (14 Dec).
- *Rejected:* the GitHub email alone. It goes to the repo owner, which is Felix until the transfer and maybe not Nikita after.

**6. The back-office notice.**
`GET /admin/problems` (signed in) returns the open problems and whether the schedule has stopped. The back-office layout reads it server-side and shows a notice above the page content:
- critical tone for unsent emails and a stopped schedule;
- warning tone for waiting slips.

It follows the Shopify Polaris Banner pattern (CLAUDE.md: the back office follows Polaris): a title saying what is wrong, one sentence saying what it means, and one action. The text uses the "meta" and "body" roles of the type scale. **The look and placement are a proposal until Felix draws the frame.**
- *Rejected:* a toast. It disappears, and a problem that lasts should not.

**7. Stripe and GitHub are covered in the runbook, not code.**
- Stripe dashboard: switch on the emails about failing webhook deliveries, and check that the account email is Nikita's after the transfer.
- GitHub: what to do when the back office says the jobs have stopped (re-enable the workflow under Actions).

## Risks / Trade-offs

- **Email is down, so the email alert is lost.** That is why the notice and the failed run exist. The notice only helps when someone opens the back office, which Nikita does every morning for the day's orders.
- **GitHub pauses schedules after 60 days without commits.** The notice catches it. GitHub also emails a warning before pausing, to the account that owns the repository.
- **The hosting itself is down.** The run fails on every job, so the repo owner hears about it. Nikita does not, unless she owns the repository after the transfer. That is a hand-over decision, noted in `docs/handover.md`.
- **False alarms.** A slip queued at 16:59 with the shop closing at 17:00 is held over to the next opening rather than raising an alarm. If false alarms turn up anyway, the thresholds in decision 3 are the place to adjust.

## Migration Plan

One migration: the `shop_problem_kind` enum, the `shop_problems` table with its partial unique index, and `shop_settings.jobs_ran_at` (nullable). No data to move. Rollback: drop the table and the column; `jobs.yml` without `check` behaves as today.

## Open Questions

None that change the build. Felix's frame for the notice replaces the proposal (task 4.3).
