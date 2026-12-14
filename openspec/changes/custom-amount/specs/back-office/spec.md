# Spec Delta: back-office

## ADDED Requirements

### Requirement: Custom amount on the till
The till SHALL offer "Eget beløb" after the three sizes. The amount field SHALL start at the occasion's Mellem price and follow the same minimum as the shop. The till SHALL have no ceiling. An order registered with a custom amount SHALL show "Eget beløb" and the amount on the order page and in the day's list.

#### Scenario: Phone order with a budget
- **WHEN** the owner registers a phone order for Bisættelse with a custom amount of 800 kr.
- **THEN** the order is saved at 800 kr., its slip prints, and the order page reads "Eget beløb · 800 kr."

#### Scenario: Below the minimum
- **WHEN** the owner types an amount below the occasion's Lille price
- **THEN** the till says so next to the field and does not save the order

#### Scenario: Above the shop's ceiling
- **WHEN** the owner types 8.000 kr. on the till and the shop's ceiling is 5.000 kr.
- **THEN** the order is saved at 8.000 kr.

### Requirement: The owner controls the custom amount in the shop
The Levering page SHALL have a switch "Eget beløb i shoppen" (on by default) and a field "Højeste eget beløb" (default 5.000 kr.). Both SHALL apply to the webshop only. The ceiling SHALL be whole kroner from 100 kr. to 100.000 kr., and not below the highest current Lille price; a refused value SHALL be explained next to the field, naming the occasion that sets the lower limit.

#### Scenario: Raising the ceiling
- **WHEN** the owner saves "Højeste eget beløb" as 8.000 kr.
- **THEN** a customer can order a custom amount of 8.000 kr. in the shop, and 8.001 kr. is refused

#### Scenario: Ceiling below a Lille price
- **WHEN** Bryllup's Lille costs 300 kr. and the owner saves a ceiling of 250 kr.
- **THEN** the setting is not saved, and the field says the ceiling must be at least 300 kr. because of Bryllup

#### Scenario: Switch off
- **WHEN** the owner turns "Eget beløb i shoppen" off
- **THEN** the occasion pages show only the three sizes, checkout refuses a custom amount, and the till still offers it
