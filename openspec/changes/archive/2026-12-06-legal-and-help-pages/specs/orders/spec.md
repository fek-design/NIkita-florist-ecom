## MODIFIED Requirements

### Requirement: Emails when an order is paid
When an order becomes paid, the buyer SHALL receive a confirmation with what was ordered, the delivery or pickup details, the total including moms, the shop's contact details and CVR-nr., the key terms in plain words (fresh flowers are exempt from the right of withdrawal, and how to report a problem with the bouquet) and a link to the full terms of sale, so the buyer keeps them on a durable medium. The owner SHALL receive the order slip laid out for printing (DD-16). Each email SHALL be sent once per order.

#### Scenario: Paid order
- **WHEN** an order becomes paid
- **THEN** the buyer gets the confirmation and the owner gets the slip

#### Scenario: Terms in the confirmation
- **WHEN** the buyer reads the confirmation email
- **THEN** it states that fresh flowers are exempt from the right of withdrawal, how to report a problem, the shop's CVR-nr., and links to `/handelsbetingelser`
