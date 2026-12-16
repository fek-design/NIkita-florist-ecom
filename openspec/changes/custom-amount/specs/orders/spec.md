# Spec Delta: orders

## MODIFIED Requirements

### Requirement: Prices come from the server
An order's line prices, delivery fee and total SHALL be calculated by the backend from the catalogue and delivery rules at the moment the order is created, in whole øre. Amounts sent by a browser SHALL be ignored, with one exception: a custom-amount line SHALL take the buyer's amount, but only if it is whole kroner, at least the occasion's current Lille price and at most the shop's ceiling for a webshop order (the owner sets it; a till order has no ceiling). Otherwise the order SHALL be refused with a Danish message, and no order SHALL be created.

#### Scenario: Tampered price
- **WHEN** a checkout request claims Mellem costs 1 kr.
- **THEN** the order is created at the catalogue price of Mellem

#### Scenario: Custom amount accepted
- **WHEN** a checkout request asks for Fødselsdag with a custom amount of 425 kr. and Lille costs 250 kr.
- **THEN** the order line is recorded as a custom amount at 425 kr.

#### Scenario: Custom amount below the minimum
- **WHEN** a request asks for a custom amount of 100 kr. on an occasion whose Lille costs 250 kr.
- **THEN** no order is created and the response says the amount is below the minimum

#### Scenario: Custom amount above the ceiling or not whole kroner
- **WHEN** a request asks for an amount above the ceiling, or for 349.50 kr.
- **THEN** no order is created

#### Scenario: Till order above the shop's ceiling
- **WHEN** the shop's ceiling is 5.000 kr. and the owner registers a till order with a custom amount of 8.000 kr.
- **THEN** the order is saved at 8.000 kr.

## ADDED Requirements

### Requirement: A custom amount counts like any bouquet
A custom-amount bouquet SHALL count against the day's capacity, the funeral limit and the pickup slot exactly like a bouquet in one of the three sizes. It SHALL appear in the order emails and the monthly figures as "Eget beløb" with its amount.

#### Scenario: Capacity
- **WHEN** four ordinary deliveries are booked for a day with room for five, and a custom-amount delivery is ordered
- **THEN** the day is full
