## ADDED Requirements

### Requirement: Daily limits by kind of delivery
Deliveries SHALL count against two daily limits, one for ordinary deliveries and one for funeral deliveries (the occasion decides which). Pickups SHALL NOT count against either; they have their limit per hour slot. An order with bouquets of both kinds SHALL count as a funeral delivery. The check and the creation of the order SHALL remain one step, as for capacity held while paying.

#### Scenario: Pickups do not use up deliveries
- **WHEN** a day has five pickups and no deliveries, with a delivery limit of 5
- **THEN** that day can still be chosen for delivery

#### Scenario: Funerals beyond the ordinary limit
- **WHEN** a day has five ordinary deliveries and three funeral deliveries, with limits 5 and 10
- **THEN** the day can still be chosen for a funeral delivery, but not for an ordinary one

### Requirement: Pickup reminder in the morning
On the morning of a pickup, at about 06:30, the buyer of a paid web order SHALL receive an email saying when and where the bouquet is ready (DD-18). The owner SHALL do nothing for it.

#### Scenario: Pickup today at 14–15
- **WHEN** a paid order is for pickup today at 14–15
- **THEN** the buyer receives one reminder that morning with the slot and the shop's address
