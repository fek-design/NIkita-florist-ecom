# Spec Delta: order-printing

## ADDED Requirements

### Requirement: A custom amount reads on paper
On the slip and the morning sheet, a custom-amount bouquet SHALL read "Eget beløb" and the amount where other bouquets show their size, so Nikita knows what she is binding for.

#### Scenario: Slip
- **WHEN** a slip prints for Fødselsdag with a custom amount of 425 kr.
- **THEN** the bouquet line reads "Fødselsdag · Eget beløb 425 kr."
