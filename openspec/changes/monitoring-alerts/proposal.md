# Proposal: monitoring-alerts

## Why

**Problem.** The roadmap has monitoring and alerts in week 6, and nothing covers it yet. Today the shop only notices trouble when a customer does. `GET /health` checks just that the database answers. A failed GitHub run emails the repo owner, but the runs succeed even when the shop is in trouble:
- order emails stuck in the outbox after five failed tries;
- slips waiting for a printer that has stopped collecting them;
- the scheduled jobs not running at all, for example after GitHub pauses scheduled workflows in a repo that has had no commits for 60 days. That is likely once the shop is handed over and nobody commits.

After the hand-over, Nikita runs the shop alone and Felix is no longer watching.

**Conclusion (Felix, 14 Dec, in explore).**
- No new accounts or services. Use what the shop already has: the 15-minute GitHub run, the shop's own email setup and the Stripe dashboard. Rejected: an uptime service (a new account; the 15-minute run already notices a dead backend) and Sentry (a new data processor and account, for little gain at a few orders a day).
- Alerts go to the **back-office email**, the address Nikita signs in with.
- A quiet notice in the back office as well, because an email alert cannot get through when email itself is what broke.
- Stripe's own emails about failing webhooks are switched on in the dashboard (a runbook step, no code).

**Success measure.**
- Each problem below, caused on purpose in a test, gives exactly one alert email and a back-office notice within one 15-minute run, and nothing more until it is solved.
- The rehearsal before the hand-over: stop the email password on purpose, place a test order, and see the notice in the back office and the failed GitHub run.
- After launch: no problem is found by a customer before Nikita knows about it (asked at the one-month check-in).

## What Changes

- **A shop check every 15 minutes**, as a new scheduled job next to `expire-orders` and `retry-emails`. It looks for:
  - order emails not sent within 30 minutes;
  - slips waiting more than 15 minutes for the printer, only when a printer is set up;
  - the scheduled jobs not having run for more than 45 minutes, seen by the back office (the check cannot report its own absence).
  - The database is already covered: if it is down, the run fails.
- **One alert email per problem** to the back-office email, when the problem first appears, in Danish, saying what is wrong and what to do. No repeats while it lasts. A short "løst" email when it clears. The emails carry counts only, never customer details.
- **A failed GitHub run while a problem lasts**, so the repo owner hears about it as well, even if the shop's email is down.
- **A notice in the back office** while a problem is open, on every back-office page. It uses Shopify Polaris's Banner pattern (critical / warning) and is a **proposal** until Felix has drawn it.
- **Runbook:** switch on Stripe's webhook-failure emails, check that the Stripe account email is Nikita's after the transfer, what each alert means, and how to wake paused GitHub schedules.

## Capabilities

### New Capabilities

- `shop-monitoring`: the shop checks its own health on a schedule, tells the owner once per problem by email, and shows open problems in the back office.

### Modified Capabilities

- `back-office`: every back-office page shows open problems from the shop check.

## Impact

- **Database:** one table of problems (kind, opened, notified, solved) and the time of the last scheduled run. One migration.
- **Backend:** a new job behind `JOB_SECRET`; alert emails through the existing admin mailer; a back-office route that lists open problems; tests with `app.inject()`.
- **Frontend:** the notice in the back-office layout.
- **CI and jobs:** `jobs.yml` calls the new job in the 15-minute run.
- **No new accounts, secrets or environment variables.** No new data processor, so no GDPR change.
- **Docs:** runbook, owner manual (what the notice means), decision log, process note.
- **Out of scope:** uptime checks from outside, error tracking (Sentry), SMS or push alerts, checking Stripe's records against the orders.
