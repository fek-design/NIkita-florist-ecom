# Spec Delta: catalog

## ADDED Requirements

### Requirement: Occasions accept a custom amount
Besides its three tiers, every visible occasion SHALL accept a custom amount ("Eget beløb"). The minimum SHALL be the occasion's current Lille price and the starting value its Mellem price. In the webshop, the maximum SHALL be one ceiling for the whole shop, set by the owner (default 5.000 kr.). The till SHALL have no ceiling. Amounts SHALL be whole kroner, stored as øre. The storefront's occasion response SHALL carry the minimum, the starting value and the ceiling. The starting value SHALL be Mellem's price, or the ceiling if Mellem is higher. If the occasion's Lille price is above the ceiling, the storefront response SHALL NOT offer a custom amount for that occasion.

#### Scenario: Bounds in the response
- **WHEN** the storefront requests Fødselsdag, where Lille costs 250 kr. and Mellem 350 kr.
- **THEN** the response says a custom amount starts at 350 kr., may not be below 250 kr., and may not exceed the shop's ceiling

#### Scenario: Lille price changes
- **WHEN** the owner raises Lille for Fødselsdag to 275 kr.
- **THEN** the minimum for a custom amount on Fødselsdag is 275 kr. from then on

#### Scenario: Lille rises above the ceiling
- **WHEN** the ceiling is 1.000 kr. and the owner raises Lille for Bryllup to 1.200 kr.
- **THEN** the storefront no longer offers "Eget beløb" on Bryllup, and the other occasions still do
