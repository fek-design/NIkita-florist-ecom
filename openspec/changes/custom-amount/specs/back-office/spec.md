# Spec Delta: back-office

## ADDED Requirements

### Requirement: Custom amount on the till
The till SHALL offer "Eget beløb" after the three sizes. The amount field SHALL start at the occasion's Mellem price and follow the same minimum and ceiling as the shop. An order registered with a custom amount SHALL show "Eget beløb" and the amount on the order page and in the day's list.

#### Scenario: Phone order with a budget
- **WHEN** the owner registers a phone order for Bisættelse with a custom amount of 800 kr.
- **THEN** the order is saved at 800 kr., its slip prints, and the order page reads "Eget beløb · 800 kr."

#### Scenario: Below the minimum
- **WHEN** the owner types an amount below the occasion's Lille price
- **THEN** the till says so next to the field and does not save the order
