# Spec Delta: catalog

## ADDED Requirements

### Requirement: Occasions accept a custom amount
Besides its three tiers, every visible occasion SHALL accept a custom amount ("Eget beløb"). The minimum SHALL be the occasion's current Lille price and the starting value its Mellem price. The maximum SHALL be one ceiling for the whole shop. Amounts SHALL be whole kroner, stored as øre. The occasion response SHALL carry the minimum, the starting value and the ceiling, so the storefront and the till show the same bounds.

#### Scenario: Bounds in the response
- **WHEN** the storefront requests Fødselsdag, where Lille costs 250 kr. and Mellem 350 kr.
- **THEN** the response says a custom amount starts at 350 kr., may not be below 250 kr., and may not exceed the shop's ceiling

#### Scenario: Lille price changes
- **WHEN** the owner raises Lille for Fødselsdag to 275 kr.
- **THEN** the minimum for a custom amount on Fødselsdag is 275 kr. from then on
