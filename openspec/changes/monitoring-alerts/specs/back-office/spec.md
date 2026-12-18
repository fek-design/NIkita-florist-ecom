# Spec Delta: back-office

## ADDED Requirements

### Requirement: Open problems are shown in the back office
While the shop check has an open problem, or the schedule has stopped, every back-office page SHALL show a notice at the top. It SHALL say in Danish what is wrong and what to do, and link to where it can be fixed when such a place exists. With no open problem, there SHALL be no notice and no empty space for one. The notice SHALL be announced to screen readers once when the page loads, not on every check.

#### Scenario: Unsent emails
- **WHEN** the problem "e-mails ikke sendt" is open with two emails
- **THEN** the day list shows "2 ordre-e-mails er ikke sendt. Kunderne har ikke fået deres bekræftelse." with what to do

#### Scenario: Schedule stopped
- **WHEN** no scheduled run has been recorded for 50 minutes
- **THEN** the back office says the automatic jobs have stopped, and that orders still come in but emails are not retried and unpaid orders are not released

#### Scenario: All well
- **WHEN** no problem is open and the last run was 10 minutes ago
- **THEN** no notice is shown
