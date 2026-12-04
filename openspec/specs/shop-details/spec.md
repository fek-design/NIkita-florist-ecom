# shop-details Specification

## Purpose
TBD - created by archiving change owner-back-office. Update Purpose after archive.

## Requirements

### Requirement: Shop details in one place
The shop's public details (name, street, postcode, town, phone, email, CVR, Facebook address) and the address orders are sent to SHALL be kept in one place. The website, the footer, the order pages and the emails SHALL read them from there, so they are always the same (P10). A detail not yet supplied SHALL be shown as "(følger)" where the law asks for it.

#### Scenario: New phone number
- **WHEN** the owner changes the phone number in "Butiksoplysninger"
- **THEN** the footer, the order confirmation page and the next confirmation email show the new number, without a code change or deploy

### Requirement: Changes to the details are announced
Every change to the shop details SHALL send an email to the owner's login email saying what changed and when.

#### Scenario: Unexpected change
- **WHEN** the shop phone number is changed
- **THEN** an email "Dine butiksoplysninger er ændret" reaches the login email with the old and new number

### Requirement: The login email is guarded
The login email SHALL be changed only after the owner confirms with her passkey again and enters a code sent to the new address; the old address SHALL be told of the change.

#### Scenario: Changing the login email
- **WHEN** the owner enters a new login email and confirms with Face ID
- **THEN** the change takes effect only after she enters the code sent to the new address, and the old address receives a notice
