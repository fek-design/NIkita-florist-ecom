# Tasks: monitoring-alerts

## 1. Data

- [ ] 1.1 Migration: enum `shop_problem_kind`, table `shop_problems` with one open row per kind, `shop_settings.jobs_ran_at`; schema types
- [ ] 1.2 Every authorised `POST /jobs/*` records `jobs_ran_at`; test

## 2. The check

- [ ] 2.1 Find unsent order emails (older than 30 minutes, `pending` or `failed`) and waiting slips (older than 15 minutes, printer set up, within opening hours, counted from the opening time); unit tests for each rule, including night and closed days
- [ ] 2.2 Open, update and close problems (one open row per kind); tests
- [ ] 2.3 `POST /jobs/check`: 200 with no problems, 503 with the open kinds; 401 without the secret, with no details; tests with `app.inject()`

## 3. Alert emails

- [ ] 3.1 Danish alert and "løst" emails to `owner.login_email` through the admin mailer, with counts and times only; a failed send is retried on the next check; tests (one email over four checks, a new email when the problem comes back, no customer data)

## 4. Back office

- [ ] 4.1 `GET /admin/problems` (signed in): open problems and whether the schedule has stopped (no run for 45 minutes); tests
- [ ] 4.2 The notice in the back-office layout: critical or warning tone, title, one sentence, one action; announced once to screen readers; nothing rendered when all is well (built as a proposal, following the Polaris Banner)
- [ ] 4.3 Felix draws the notice in Figma; the build follows his frame
- [ ] 4.4 e2e: an order email stuck in the outbox shows the notice on the day list; clearing it removes the notice (tagged @shared-state)

## 5. Schedule

- [ ] 5.1 `jobs.yml`: the 15-minute run calls `expire-orders retry-emails check`, with `check` last

## 6. Docs and close

- [ ] 6.1 Runbook: what each alert means and what to do; Stripe webhook-failure emails and the account email; re-enabling paused GitHub schedules
- [ ] 6.2 Owner manual: the notice, in plain Danish
- [ ] 6.3 `docs/handover.md`: who owns the repository after the transfer decides who gets the failed-run emails (no new secret)
- [ ] 6.4 Decision-log entry (problem, conclusion, success measure, rejected options: uptime service, Sentry, a toast)
- [ ] 6.5 Process note, linked from design.md
- [ ] 6.6 Rehearsal: break the email password on purpose in a test setup, place an order, see one alert, the failed run and the notice; restore it and see "løst"
