# Spec Delta

## ADDED Requirements

### Requirement: A test round with people before hand-in

At least one usability test round with at least three people from outside the project SHALL be held on the running shop before the report is handed in. Participants SHALL use their own phone, and at least one session SHALL use a laptop. Each task SHALL be tied to a written success criterion from a logged decision, so the result confirms or refutes it. Notes SHALL be taken on the kit's note sheet with the participant's consent, and SHALL hold no name or contact detail.

#### Scenario: A task tied to a criterion

- **WHEN** a participant fills in checkout
- **THEN** the note sheet records whether "Gentag e-mail" was typed, pasted or filled by the browser, which is DD-25's criterion

#### Scenario: Before the first session

- **WHEN** the round is about to start
- **THEN** the hi-fi set and the live build being tested are frozen as a version, as "Versions are kept between tests" requires

#### Scenario: A finding that changes the design

- **WHEN** a test finding contradicts a logged decision
- **THEN** the decision log entry gets the result, and Felix decides whether the design changes
