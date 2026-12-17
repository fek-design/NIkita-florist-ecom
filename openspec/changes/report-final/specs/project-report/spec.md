# Spec Delta

## Purpose

The final report argues for the shop's design decisions. This capability says what it must contain, how each claim is backed by evidence, and the limits on length and language.

## ADDED Requirements

### Requirement: The character count can be repeated

The count of the counted text SHALL come from a script committed with the report, so anyone can run it again on the same draft and get the same number. The script SHALL count characters including spaces, from chapter 1 up to the sources, and SHALL leave out markdown syntax (heading marks, bold and italic marks, bullet marks, rules), figure captions, decision cards and table rows, as the length requirement excludes them. It SHALL print the total and the margin to 24,000, and the count of the handed-in draft SHALL be recorded in the process note.

#### Scenario: Counting a draft

- **WHEN** the script is run on a draft
- **THEN** it prints the counted characters, the margin to 24,000 and the count per chapter, and running it twice gives the same numbers

#### Scenario: Markdown does not inflate the count

- **WHEN** a sentence is made bold or turned into a bullet
- **THEN** the count changes by nothing

#### Scenario: Before hand-in

- **WHEN** the final draft is counted
- **THEN** the total is at most 24,000 and the number is written in the process note with the date and the draft's file name

### Requirement: The handed-in draft has no placeholders or notes to the author

The handed-in draft SHALL contain no bracketed placeholder, no note addressed to the author, and no marker saying a section is still a draft. A result that was not obtained before hand-in SHALL be stated as not obtained, never left as a placeholder or guessed.

#### Scenario: A test not run before hand-in

- **WHEN** the hand-over test of the monitoring has not been run by hand-in
- **THEN** the story and Tabel 1 say it has not been run and what it will show, and no result is claimed

#### Scenario: A search before hand-in

- **WHEN** the final draft is searched for "[" followed by capital letters, "UDBYGGES" and "Til Felix"
- **THEN** nothing is found in the report or its appendices

### Requirement: A proofread after the last change

The final draft SHALL be proofread in full after its last content change. The proofread SHALL cover spelling and grammar, consistent terms and abbreviations, every number, date and quote against its source, citations against the source list in both directions, references to figures, tables and appendices, the language rules of the length requirement, and the anonymity of the test participants. Every correction SHALL be logged in the process note.

#### Scenario: A content change after the proofread

- **WHEN** a sentence is changed after the proofread
- **THEN** that passage is proofread again and the count is run again before hand-in

#### Scenario: A citation without a source

- **WHEN** the text cites an author and year that the source list does not have
- **THEN** the proofread adds the source or removes the citation, and logs which
