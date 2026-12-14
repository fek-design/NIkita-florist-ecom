# Spec Delta: storefront

## ADDED Requirements

### Requirement: Custom amount on the occasion page
The occasion page SHALL offer "Eget beløb" as a fourth choice after the three tiers, in the same choice group, so exactly one of the four is selected. Choosing it SHALL show an amount field in whole kroner. The field SHALL start at the occasion's Mellem price, and the page SHALL state the minimum in words. The add button SHALL show the amount. An amount below the minimum, above the ceiling, or not a whole number SHALL be refused next to the field, in words, before the bouquet is added. The photo SHALL be the Mellem photo.

#### Scenario: Choosing a custom amount
- **WHEN** a visitor on Fødselsdag chooses "Eget beløb"
- **THEN** an amount field appears with 350 kr. in it and the words "Mindst 250 kr.", and the add button shows 350 kr.

#### Scenario: Too low
- **WHEN** the visitor types 200 and tries to add the bouquet
- **THEN** the bouquet is not added and the field says the amount must be at least 250 kr.

#### Scenario: By keyboard
- **WHEN** a keyboard user reaches the choice group
- **THEN** "Eget beløb" is reachable like the three sizes, and the amount field follows it in the tab order once chosen

### Requirement: Custom amount in the cart
A cart line with a custom amount SHALL show "Eget beløb" and the amount where other lines show the size and its price, and the total SHALL use that amount. When the cart refreshes prices, it SHALL keep the buyer's amount. If the occasion's Lille price has since risen above it, the cart SHALL mark the line and ask for a new amount, and leave the line out of the total until it is changed.

#### Scenario: Line with a custom amount
- **WHEN** the cart holds Fødselsdag with a custom amount of 425 kr. for pickup
- **THEN** the line reads "Eget beløb" and 425 kr., and the total is 425 kr.

#### Scenario: Minimum rose
- **WHEN** the stored amount is 250 kr. and Lille now costs 275 kr.
- **THEN** the line is marked, the cart asks for at least 275 kr., and checkout waits until the amount is changed
