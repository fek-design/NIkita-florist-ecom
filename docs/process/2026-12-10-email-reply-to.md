# Email: Reply-To and the production setup, 10 Dec 2026

## Goal

Felix asked "what about email setup?" before the hand-over week. Check what is built, what is missing on production, and what only he can do.

## Inputs

D-011 (SMTP out through a mailbox; Felix's Gmail until the hand-over, 5 Dec), `docs/handover.md` (mailbox row: "not set up on production yet"), the mailer, the outbox and the retry job.

## Found

- Built: the outbox (every message logged), sending on payment, the 15-minute retry (five tries over 48 hours), pickup reminders and the morning sheet, the monthly email, Mailpit locally.
- **A gap:** no Reply-To. With Felix's Gmail as the sender, a customer replying to "Tak for din bestilling" would have written to Felix, not Nikita. Gmail also rewrites the sender to the account's own address, so `MAIL_FROM` cannot simply be her Hotmail.
- Not built: reading bounces over IMAP (D-011's second half). Left out: on a preview with test orders a bounce is rare, the outbox already records SMTP refusals, and the domain mailbox at hand-over changes the setup anyway. Recorded here rather than silently dropped.

## Decision

Customer emails carry `Reply-To` = the shop's email from Butiksoplysninger (DD-44: her details from one place). Stored with the message in the outbox (migration 0022), so a retry keeps it; the slip to the owner has none. Rejected: a `MAIL_REPLY_TO` environment variable (a second place for her address, which DD-44 avoids).

## Checks

Backend 278 tests, three full runs in a row (one assertion first depended on another test file's shop details and failed once in parallel; it now compares the Reply-To with the address printed in the same email). The setup steps for Felix are in `docs/runbook.md`, "Email on production".

## Open

Felix: the Gmail app password, the five variables on Vercel, `JOB_SECRET` and `JOBS_URL` on GitHub, one test order. IMAP bounces: with the domain mailbox, or not at all.
