# Spec Delta

## Purpose

The final report argues for the shop's design decisions. This capability says what it must contain, how each claim is backed by evidence, and the limits on length and language.

## ADDED Requirements

### Requirement: The problem statement has two sides

The problem statement SHALL name both users and the tension between them: the owner's time per order, and the mobile buyer's trust and completion of the order. Each story SHALL say which side it serves, and where it trades one side against the other. Trust SHALL be argued from elements the shop actually has, and the conclusion SHALL open with a direct answer to both sides of the problem statement.

#### Scenario: A story that favours the owner

- **WHEN** a story describes a choice made to save the owner's time
- **THEN** it also says what the choice costs or gives the buyer

#### Scenario: The conclusion

- **WHEN** the conclusion is read
- **THEN** its first sentences answer how the shop saves the owner's time and how it gives the buyer clarity and trust

#### Scenario: The question is read alone

- **WHEN** the examiner reads only the problem statement
- **THEN** the buyer and the owner are both in it

### Requirement: Every story ends in a stated evidence state

Each story SHALL end in exactly one of three states: confirmed by a test with people, refuted by a test with people and changed or marked for change, or a pre-launch risk that cannot be tested before launch. A pre-launch risk SHALL name the check after launch, when it is made, and what happens if it fails. No story SHALL present a criterion as met without a result behind it.

#### Scenario: A hypothesis fails in the test

- **WHEN** test participants paste or autofill the same address into "Gentag e-mail"
- **THEN** the email story says the hypothesis failed, what the test showed, and what changes

#### Scenario: A criterion that only launch can measure

- **WHEN** a criterion depends on real orders, such as returned confirmation emails or the owner's minutes per day
- **THEN** the story labels it a pre-launch risk with its post-launch check and the action if the check fails

### Requirement: Results are reported as observed

The report SHALL report test results as they were observed, with the number of participants, the device, and what each one did. It SHALL NOT invent, combine or estimate participants or results. A synthetic persona walkthrough SHALL be named as one and SHALL NOT be counted as a test with people. A score instrument such as SUS SHALL NOT be reported from fewer than three participants; with one participant the test is reported as a qualitative walkthrough of named hypotheses.

#### Scenario: One participant

- **WHEN** one person took part
- **THEN** the report says one, states what that person did per hypothesis, reports no score, and claims no rate or share of buyers

#### Scenario: Agent runs

- **WHEN** the report cites the agent runs of 10 Dec
- **THEN** it calls them a synthetic persona walkthrough and says what agents cannot show

### Requirement: Limits of the evidence are named

The reflection SHALL name the limits of the evidence: client-proxy bias (everything known about buyers came from the owner, three competitor shops and published research, not from buyers), one test participant, and a test held after the build instead of before. The conclusion SHALL name what more time would have been spent on.

#### Scenario: The examiner asks about buyers

- **WHEN** the examiner asks whether any buyer was asked
- **THEN** chapter 9 already says no, names client-proxy bias, and says what it may have hidden

#### Scenario: The conclusion

- **WHEN** the conclusion is read
- **THEN** it names more participants, testing before building, and buyer evidence as the work more time would have bought

### Requirement: The foundations are in the main text

The main text SHALL explain the technical and design foundations in its own chapter of about 3,500 characters: the stack and why the frontend never touches the database, the data model, money in whole øre, payment through Stripe, the law that applies to the shop (the withdrawal exemption for perishable goods, GDPR), and the accessibility and usability principles. The appendix SHALL hold only tables, logs and the full decision list.

#### Scenario: The examiner reads only the counted pages

- **WHEN** the examiner reads the counted text and no appendix
- **THEN** they can say how the shop is built, why, and which laws and principles it follows

### Requirement: Contradictions inside the report are resolved

The report SHALL NOT claim something in one story that another story undercuts. Where a dependency on the author remains after hand-in, the report SHALL say which part depends on him and what the owner can do without him.

#### Scenario: The cutouts

- **WHEN** the photo story says the author makes the cutouts
- **THEN** it also says that the owner can upload her own photos without cutouts and the shop still works, and what is lost (the uniform ground)

### Requirement: Length and language

The counted text SHALL be at most 24,000 characters including spaces (10 standard pages of 2,400), aiming at about 22,500. Cover, contents, chapter breakers, figures, captions, decision cards, tables, sources and appendices SHALL NOT count. The text SHALL be in Danish, first person, and SHALL contain no em dashes, no en dashes used as dashes, and no AI-typical phrasing or formatting. AI SHALL be named where it changed a decision, and the author SHALL own each instruction he gave it. Repository paths and decision-log numbers SHALL NOT appear in the counted text; the text refers to an appendix instead.

#### Scenario: Before hand-in

- **WHEN** the final text is checked
- **THEN** a character count of the counted text is at most 24,000 and a search for "—" and " – " finds nothing
- **AND** a search for "DD-" and for file paths in the counted text finds nothing

#### Scenario: AI in a story

- **WHEN** a story mentions an AI recommendation or misreading
- **THEN** it says what I asked for, what was missing in the request, and what I decided
