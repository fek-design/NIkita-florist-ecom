# Personal data (GDPR)

The shop's record of what personal data it handles, who else handles it, how long it is kept, and what to do when someone asks. **Nikita Nielsen is the data controller** and owns this document after the hand-over; Felix keeps it correct until then. The customer-facing version is the privacy policy (`/privatlivspolitik`). When either changes, change both.

Written 10 Dec 2026 from the code (the 5 Dec data map in [process/2026-12-05-legal-and-help-pages.md](process/2026-12-05-legal-and-help-pages.md), updated). It doubles as the record of processing activities (GDPR art. 30): the shop processes orders regularly, so the small-business exemption does not apply.

## 1. Data map

| Data | Whose | Where it is stored | Why | Legal basis | Kept |
|---|---|---|---|---|---|
| Name, email, phone | Buyer | `orders` (Neon, Frankfurt) | Order confirmation, contact about the order | Contract (6(1)(b)) | 5 years after the end of the year of purchase (bookkeeping law), then deleted |
| Name, address, phone, "nobody home" choice, latest time | Recipient | `orders` | Delivery | Contract; the recipient's data is given by the buyer for that purpose | As above |
| Card text, wishes | Buyer (may mention others) | `order_lines` | Making the bouquet | Contract | As above |
| Payment state and Stripe reference (no card data) | Buyer | `orders`; card data only at Stripe | Payment, refunds, bookkeeping | Contract; legal obligation (6(1)(c)) | As above |
| Emails sent about the order | Buyer | `email_outbox` | Resending, proof of what was sent | Contract | As above (deleted with the order) |
| Unpaid checkout (all of the above, payment never completed) | Buyer, recipient | `orders` with state `expired` | Helping someone whose payment failed | Contract (pre-contractual steps) | **30 days**, then deleted |
| Phone and counter orders typed by the owner | Buyer, recipient | `orders` | Same as web orders | Contract | 5 years, as above |
| IP address at checkout | Visitor | `rate_limit_hits` | Slowing abuse of checkout (20 starts per 10 min) | Legitimate interest (6(1)(f)): the shop's security | **1 day** |
| IP address and request in server logs | Visitor | Vercel's logs | Finding errors | Legitimate interest | Vercel's log retention (short on the Hobby plan; check the current plan's limit) |
| Cart | Visitor | The visitor's own browser (localStorage) | Keeping the cart between visits | Strictly necessary for the service the visitor asks for (no consent needed, cookie rules § 3(2)) | Until the visitor empties it |
| Checkout form while filling it in | Visitor | The visitor's browser (sessionStorage) | Not losing the form on "Tilbage til kurven" | As above | Until the tab is closed |
| Owner's sign-in email, password hash, passkeys, sessions, known devices, sign-in codes | Owner | `owner`, `passkeys`, `sessions`, `known_devices`, `login_codes` | Protecting the back office | Legitimate interest; the owner's own account | Sessions until they expire; codes 7 days; passkeys and devices until removed |
| Encrypted database backups (everything above in `orders` etc.) | All | GitHub Actions artifacts | Restoring after a failure (D-012) | Legitimate interest; integrity and availability (art. 32) | **14 days** |
| Map | Visitor | Google, only after the visitor clicks the map link | Showing the way | The visitor's own action; nothing is sent before the click | Google's own terms |

**Not collected:** no analytics, no tracking or advertising cookies, no newsletter, no accounts for customers, no fonts or scripts from other sites. So there is no consent banner.

**Special categories (art. 9):** none are asked for. A sympathy or funeral order can reveal a death, and a card text can say anything. This is handled like the rest of the order: seen only by the shop, deleted on the same schedule.

## 2. Processors and data processing agreements

| Processor | What they handle | Where | Agreement | Third-country transfer | Status 10 Dec |
|---|---|---|---|---|---|
| Vercel Inc. | Hosting of shop and backend; logs | EU functions (Frankfurt, D-003); company in the USA | Vercel's DPA, part of its terms ([vercel.com/legal/dpa](https://vercel.com/legal/dpa)) | USA: EU-U.S. Data Privacy Framework, standard contractual clauses as fallback | In Felix's account. **At hand-over: she accepts the terms in her own account** |
| Neon (Databricks) | The database | AWS eu-central-1 (Frankfurt); company in the USA | Neon's DPA ([neon.com/dpa](https://neon.com/dpa)) | As above | As above |
| Stripe | Payment, card data, the buyer's name and email for the receipt | EU and USA | Stripe's DPA, part of the Stripe Services Agreement | As above | Test mode in Felix's account. **She signs up with her CVR; the DPA comes with it** |
| GitHub (Microsoft) | Encrypted backups; the code (no personal data in it) | USA | GitHub Data Protection Agreement, part of the customer terms | As above. The backups are encrypted before they leave the runner; GitHub cannot read them | In Felix's account until the repository is transferred |
| Mail provider | Order emails out | Gmail (Google) until hand-over; then her domain's provider | Google Workspace/Gmail terms; for the domain mailbox, the provider's DPA | Depends on the provider: prefer one in the EU | **To choose with the domain (D-011)** |

Each is a processor (art. 28): they act on the shop's instructions only. Stripe is also a controller for its own anti-fraud and legal duties; its privacy policy covers that.

The privacy policy names each of them. When one is added or swapped, add a row here and a line in the policy, in the same change.

## 3. Retention, and how it is enforced

The rules in the table above are carried out by the code, not by memory: `backend/src/jobs/retention.ts`, run every morning by the scheduled jobs (`.github/workflows/jobs.yml` → `/jobs/morning`).

- Orders older than five years after the end of the year they were placed in are deleted with their lines, emails and print jobs. Assumes her financial year is the calendar year; if her accountant says otherwise, change `bookkeepingCutoff`.
- Unpaid checkouts: deleted 30 days after they were started.
- Sign-in leftovers and rate-limit counters: deleted once expired.
- Backups expire on their own after 14 days (GitHub artifact retention). An order deleted from the database is gone from all backups 14 days later.

Tested in `backend/src/jobs/retention.test.ts`, including that a second run deletes nothing more.

## 4. When someone asks about their data

Anyone may ask to see, correct, delete, restrict or receive their data, or object (art. 15–21). The answer is due **within one month** (art. 12(3)), free of charge.

1. **Check who is asking.** Reply only to the email address or phone number on the order. Someone asking for another person's data gets nothing without that person's consent.
2. **Find the orders.** In the back office, by date and name. A technician can search all orders by email:
   ```sql
   select id, created_at, payment_state, buyer_name, recipient_name
   from orders where lower(buyer_email) = lower('<email>') order by created_at;
   ```
3. **To see (access):** send the person what the order holds: their details, the recipient's details as they gave them, card text, wishes, dates, amount, and the list above of where it is kept and for how long. A short email is enough; a copy of the order confirmation covers most of it.
4. **To correct:** change the details on the order (contact the technician if the back office has no field for it).
5. **To delete:** orders still inside the bookkeeping period **cannot be deleted** (art. 17(3)(b)); say so, and that they will be deleted automatically when it ends. What can go now: an unpaid checkout, or the card text and wishes on an order already delivered, if the person asks. A technician does it, and writes down the date and what was done:
   ```sql
   -- an unpaid checkout, everything:
   delete from orders where id = <id> and payment_state = 'expired';
   -- card text and wishes on a delivered order:
   update order_lines set card_message = '', wish = '' where order_id = <id>;
   ```
   The backups still hold it for up to 14 days; say so in the reply.
6. **Note it.** Keep a short log (date, who, what was asked, what was done, date answered) in the shop's mailbox or a folder. It shows the shop answered in time.

## 5. If data is lost or exposed (a breach)

Examples: the database password leaks, a laptop with a backup key is lost, an email with an order goes to the wrong person.

1. **Stop it:** change the leaked password or key (see [handover.md](handover.md) for where each one is set), revoke sessions (`delete from sessions;` signs everyone out of the back office).
2. **Within 72 hours,** report to Datatilsynet ([datatilsynet.dk](https://www.datatilsynet.dk), "Anmeld brud på persondatasikkerheden") unless it is unlikely to harm anyone (art. 33). When in doubt, report.
3. **Tell the people affected** if the risk to them is high (art. 34), in plain Danish: what happened, what it means for them, what the shop has done.
4. **Write it down** either way: what happened, when it was found, what was done, whether it was reported and why.

## 6. Security measures (art. 32), in short

Encrypted connections (HTTPS, HSTS); database in the EU; no card data in the shop; back office behind password plus email code or a passkey, with rate limits and device cookies; every back-office route refuses a caller without a session (tested); checkout rate-limited; strict security headers; secrets only in environment settings, history scanned; nightly encrypted backups with a rehearsed restore. Details and dated results: [process/2026-12-10-hardening.md](process/2026-12-10-hardening.md).

## 7. Open, for the hand-over

- Nikita reads this document and the privacy policy and approves them; she is responsible for them.
- Accept the processors' terms in her own accounts as each one moves (section 2).
- Choose the mail provider, preferably one in the EU, and add its row.
- Confirm her financial year with her accountant (section 3).
- Decide where the request log and breach log live.
