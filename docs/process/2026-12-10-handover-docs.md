# Hand-over documents, 10 Dec: owner manual and runbook

Branch `docs/handover-manual`. The roadmap's week-6 hand-over item ("short owner manual (add a product, handle an order, refund) … technical README and `docs/runbook.md`"), done early because Felix asked for the whole plan today.

## Goal

Nikita can run the shop from her phone without calling anyone, and whoever looks after it technically can deploy, roll back and recover without Felix.

## Inputs

The back-office code (every label in the manual was read from the components, not remembered); the hand-over sheet; D-003, D-008, D-011, D-012, D-018; today's hardening and GDPR notes.

## Decisions

- **The manual is in Danish**, unlike the other docs: it is for Nikita (CLAUDE.md: customer- and owner-facing text in Danish). One page, ordered by how often she needs it: sign in, every day, phone orders, occasions, delivery settings, Mere, refunds, trouble. *Opinion.*
- **Refunds are done in Stripe**, not in the back office, because the back office has no refund button; the webhook marks the order "Refunderet" by itself. Said plainly in the manual rather than building a button today.
- **The runbook is a symptom table**, not prose: the person reading it has a broken shop and wants the first place to look. The 500-on-start-up trap from the roadmap is the first row.
- Both linked from the README and the hand-over sheet.

## How it was checked

Labels compared against the code (two corrections on the way: the till's choices are "I butikken nu" and "Telefon", and a phone order is finished with "Videre" then "Opret og print seddel"; "Skift login-e-mail" lives inside Butiksoplysninger). Commands and paths in the runbook checked against the repository.

## Open

- Nikita reads the manual on her phone, ideally while doing one test order; anything she stumbles on is rewritten.
- The transfer rehearsal (week 6) will test the runbook's deploy and roll-back sections for real.
