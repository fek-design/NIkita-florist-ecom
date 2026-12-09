# orders Specification

## Purpose
What an order is and how it moves: its lines and totals, where it came from, its payment state, and how it holds the shop's capacity.

## Requirements

### Requirement: Prices come from the server
An order's line prices, delivery fee and total SHALL be calculated by the backend from the catalogue and delivery rules at the moment the order is created, in whole øre. Amounts sent by a browser SHALL be ignored.

#### Scenario: Tampered price
- **WHEN** a checkout request claims Mellem costs 1 kr.
- **THEN** the order is created at the catalogue price of Mellem

### Requirement: Orders record source and payment state
Every order SHALL record where it came from (web, telefon or butik) and its payment state: pending, paid, expired or refunded. There SHALL be no work states; the owner's pinboard is the work status (DD-17).

#### Scenario: Web order created
- **WHEN** a customer presses "Betal"
- **THEN** an order with source web and state pending exists

### Requirement: Paid only on confirmed payment
An order SHALL become paid only when the payment provider's signed notification confirms the payment. A notification that fails signature verification SHALL change nothing. The same notification received twice SHALL have the effect of one.

#### Scenario: Valid notification
- **WHEN** the provider sends a signed "payment completed" notification for a pending order
- **THEN** the order becomes paid

#### Scenario: Forged notification
- **WHEN** a notification arrives with an invalid signature
- **THEN** it is refused and no order changes

#### Scenario: Duplicate notification
- **WHEN** the same paid notification arrives twice
- **THEN** the order is paid once and the emails are sent once

### Requirement: Capacity is held while paying
A pending order SHALL count against its day's capacity and, for pickup, its slot, for as long as its payment can still complete, plus a short margin (about half an hour in all). When the payment expires or fails, the order SHALL become expired and stop counting. Checking capacity and creating the pending order SHALL be one step, so two customers cannot take the last place.

#### Scenario: Last place taken during payment
- **WHEN** one place is left on a day and a customer starts paying for it
- **THEN** a second customer is told the day is full until the first payment completes or expires

#### Scenario: Abandoned payment
- **WHEN** a customer leaves the payment page and the hold runs out
- **THEN** the order is expired and the place is offered again

### Requirement: Emails when an order is paid
When an order becomes paid, the buyer SHALL receive a confirmation with what was ordered, the delivery or pickup details, the total including moms, the shop's contact details and CVR-nr., the key terms in plain words (fresh flowers are exempt from the right of withdrawal, and how to report a problem with the bouquet) and a link to the full terms of sale, so the buyer keeps them on a durable medium. The owner SHALL receive the order slip laid out for printing (DD-16). Each email SHALL be sent once per order.

#### Scenario: Paid order
- **WHEN** an order becomes paid
- **THEN** the buyer gets the confirmation and the owner gets the slip

#### Scenario: Terms in the confirmation
- **WHEN** the buyer reads the confirmation email
- **THEN** it states that fresh flowers are exempt from the right of withdrawal, how to report a problem, the shop's CVR-nr., and links to `/handelsbetingelser`

### Requirement: Refunds are recorded
When the payment provider reports a full refund, the order SHALL become refunded and stop counting against capacity if its date has not passed.

#### Scenario: Refund before the day
- **WHEN** an order for Friday is refunded on Wednesday
- **THEN** the order is refunded and Friday has one place more

### Requirement: Wishes reach the owner
Each bouquet on an order SHALL keep its wish, if any, of at most 200 characters. The buyer's confirmation (email and page) and the owner's printed slip SHALL show each wish with its bouquet, so the owner never has to call back to learn it.

#### Scenario: Wish on the slip
- **WHEN** an order with the wish "Ingen liljer" on one bouquet is paid
- **THEN** the owner's slip shows "Ingen liljer" with that bouquet, and the buyer's confirmation shows it too

#### Scenario: Too long a wish
- **WHEN** checkout receives a wish of more than 200 characters
- **THEN** the order is refused with a problem on that bouquet, and nothing is stored

### Requirement: A card is priced per bouquet
The server SHALL add the card price (20 kr., a shop setting) to each bouquet line that has a card message, multiplied by the line's quantity, and SHALL ignore any card price sent by the browser. The slip SHALL print each card text in a box marked for cutting out.

#### Scenario: Card charged once per bouquet
- **WHEN** an order has one bouquet with a card and one without
- **THEN** the order total includes one card price of 20 kr., and the payment page shows it

#### Scenario: Card text to cut out
- **WHEN** the owner prints the slip of an order with a card
- **THEN** the card text stands in its own box with a cutting line, apart from the rest of the slip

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
