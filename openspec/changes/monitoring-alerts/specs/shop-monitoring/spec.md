# Spec Delta: shop-monitoring

## Purpose

The shop checks its own health on a schedule and tells the owner about a problem before a customer notices it, without any service beyond those the shop already uses.

## ADDED Requirements

### Requirement: The shop checks itself every 15 minutes
A scheduled check SHALL run with the 15-minute jobs, behind the same job secret. It SHALL open a problem when:
- an order email has not been sent within 30 minutes of being queued;
- a printer is set up and a slip has waited more than 15 minutes without being printed.

A problem SHALL close on the first check that no longer finds it. A call without the job secret SHALL be refused, and SHALL reveal nothing about the shop's state.

#### Scenario: Email stuck
- **WHEN** an order confirmation has been waiting in the outbox for 31 minutes
- **THEN** the check opens the problem "e-mails ikke sendt" with the number of emails waiting

#### Scenario: Solved
- **WHEN** the waiting emails are sent and the next check runs
- **THEN** the problem is closed

#### Scenario: No printer
- **WHEN** no printer is set up and slips are in the queue
- **THEN** no printer problem is opened

#### Scenario: Without the secret
- **WHEN** the check is called without the job secret
- **THEN** the response is 401 and contains no problem details

### Requirement: The owner is told once per problem by email
When a problem opens, the shop SHALL send one email to the back-office email (the address the owner signs in with). It SHALL be in Danish and say what is wrong, what it means for customers, and what to do first. While the problem stays open, no further email SHALL be sent for it. When it closes, one short email SHALL say it is solved. Alert emails SHALL carry counts and times only, never customer names, addresses or order contents.

#### Scenario: One email, not one every 15 minutes
- **WHEN** emails stay unsent through four checks in a row
- **THEN** the owner has received exactly one alert email about it

#### Scenario: The problem comes back
- **WHEN** a problem closes and the same kind opens again a day later
- **THEN** a new alert email is sent

#### Scenario: No customer data
- **WHEN** an alert about three unsent order emails is sent
- **THEN** the email states the number three and the oldest time, and no customer name or address

### Requirement: A failed run while a problem is open
While at least one problem is open, the scheduled check SHALL answer with an error status, so the scheduled run fails and the repository owner is told by the platform, even if the shop's own email is broken. The jobs earlier in the same run SHALL still have run.

#### Scenario: Email itself is broken
- **WHEN** the shop cannot send email and an order email is stuck
- **THEN** the alert email cannot be delivered, the scheduled run fails, and the back office shows the problem

### Requirement: The last run is recorded
Each scheduled run SHALL record when it ran, so the back office can tell when the schedule has stopped. The schedule SHALL count as stopped when no run has been recorded for 45 minutes.

#### Scenario: Schedule paused
- **WHEN** the last recorded run was 50 minutes ago
- **THEN** the back office reports that the automatic jobs have stopped
