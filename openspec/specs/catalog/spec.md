# catalog Specification

## Purpose
Holds the shop's catalogue (occasions sold in three priced tiers) and its delivery rules, and serves them read-only to the storefront, so that every page and the later checkout work from one source of prices and rules.

## Requirements

### Requirement: Occasions are sold in three tiers
Every occasion SHALL have exactly three tiers, Lille, Mellem and Stor, in that order. Each tier SHALL have its own price, stored as whole øre including moms, and a size or description in words. Prices SHALL be greater than zero, and each tier SHALL cost more than the one before it.

#### Scenario: Occasion with its tiers
- **WHEN** the storefront requests a visible occasion
- **THEN** the response contains three tiers in the order Lille, Mellem, Stor, each with a price in øre and a size in words

#### Scenario: Incomplete occasion is not offered
- **WHEN** an occasion has fewer than three tiers, or a tier with no price
- **THEN** it does not appear in the list and its address answers as not found

#### Scenario: Prices rise with size
- **WHEN** someone tries to save a tier price that is not higher than the smaller tier's price
- **THEN** the database refuses it

### Requirement: Only visible occasions reach customers
The list of occasions SHALL contain only occasions marked visible, in the owner's sort order. Each entry SHALL carry its name, address, intro, lowest price, its Mellem photo if there is one (else any size's photo), its hero photo if there is one, and whether it is sold out. A sold-out occasion SHALL still be listed, marked as sold out.

#### Scenario: Hidden occasion
- **WHEN** an occasion is marked hidden
- **THEN** it is missing from the list and its address answers as not found

#### Scenario: Sold out
- **WHEN** an occasion is marked sold out
- **THEN** it stays in the list with a sold-out flag, so the storefront can say so in words

#### Scenario: Unknown address
- **WHEN** the storefront requests an occasion address that does not exist
- **THEN** the API answers 404 with no other data

#### Scenario: List photo is Mellem
- **WHEN** an occasion has photos for Lille, Mellem and Stor
- **THEN** its list entry carries the Mellem photo

#### Scenario: Hero photo in the list
- **WHEN** an occasion has a hero photo
- **THEN** its list entry carries that photo separately from the Mellem photo

### Requirement: Photos belong to occasions
An occasion MAY have photos. Each photo SHALL have an address, alt text in Danish and a role: main, scale (showing the size), detail or hero (the front-page photo). A main photo SHALL belong to one size (Lille, Mellem or Stor); an occasion SHALL have at most one main photo per size and at most one hero photo. The occasion response SHALL return its photos main first, each with its size.

#### Scenario: Occasion without photos
- **WHEN** an occasion has no photos yet
- **THEN** the API returns an empty photo list and the occasion is still shown

#### Scenario: Photos per size
- **WHEN** an occasion has main photos for Lille and Mellem but not Stor
- **THEN** the occasion response returns both, each marked with its size, and no photo for Stor

#### Scenario: Existing photos become Mellem
- **WHEN** the database is migrated with an occasion that had one main photo
- **THEN** that photo is the occasion's Mellem photo, and nothing else changes for the customer

### Requirement: Delivery rules come from settings
The API SHALL publish the delivery rules customers need: the delivery fee, the same-day cut-off time, the weekdays with delivery, the specific closed dates from today on, whether pickup is offered, and the opening hours. The daily capacity SHALL NOT be published.

#### Scenario: Rules for the storefront
- **WHEN** the storefront requests the delivery rules
- **THEN** it receives the fee in øre, the cut-off as a time of day in Danish time, the delivery weekdays, upcoming closed dates, pickup on or off, and opening hours, and no capacity figure

### Requirement: Postcode check before checkout
The API SHALL answer whether the shop delivers to a given Danish postcode, and at what fee, so customers learn it before checkout (P3). Pickup in the shop is a choice of its own, not only a fallback: every answer SHALL also say whether pickup is offered, inside the zone as well as outside it (Felix, 19 Nov: "we deliver to Holbæk omegn for 80 kr. and we also do pickup in the shop").

#### Scenario: Inside the zone
- **WHEN** a customer checks 4300
- **THEN** the answer is: delivery possible, town Holbæk, fee 8000 øre, and pickup offered

#### Scenario: Outside the zone
- **WHEN** a customer checks 8000
- **THEN** the answer is: no delivery, pickup offered

#### Scenario: Not a postcode
- **WHEN** the value is not four digits
- **THEN** the API answers 400 and names the problem

### Requirement: Placeholder data is marked
Every occasion, price, postcode and setting that has not been confirmed by the owner SHALL be marked as a placeholder, and the API SHALL pass that mark on, so previews can show it and nothing unconfirmed goes live unnoticed.

#### Scenario: Seeded data
- **WHEN** the database is seeded from scratch
- **THEN** every seeded occasion, postcode and the settings row carry the placeholder mark

#### Scenario: Seeding twice
- **WHEN** the seed is run on a database that already holds the seed data
- **THEN** no row is duplicated and rows the owner has confirmed are left unchanged

### Requirement: Available delivery dates
The API SHALL list the dates a customer can choose, for delivery or for pickup, from today in Danish time up to 60 days ahead. A date SHALL be offered only if it is one of the delivery weekdays and not a closed date. Today SHALL be offered only before the same-day cut-off time. The answer SHALL NOT reveal the daily capacity. Capacity is added to this rule when orders exist.

#### Scenario: Before the cut-off
- **WHEN** dates are requested at 10:00 Danish time on a delivery weekday
- **THEN** today is the first date offered

#### Scenario: After the cut-off
- **WHEN** dates are requested at 12:30 Danish time on a delivery weekday with a 12:00 cut-off
- **THEN** today is not offered and the first date is the next delivery weekday

#### Scenario: Closed days and weekdays
- **WHEN** the week contains a Sunday (not a delivery weekday) and a closed date
- **THEN** neither date is offered

#### Scenario: Window
- **WHEN** dates are requested
- **THEN** no date later than 60 days from today in Danish time is offered

### Requirement: Pickup slots
The API SHALL publish the pickup slots for a chosen day: one-hour slots within that day's opening hours, from the next whole hour on today, each marked available or full against the number of pickups the owner accepts per slot (DD-18). It SHALL NOT publish how many places are left. Opening hours and pickups per slot come from the shop settings and are placeholders until the owner confirms them.

#### Scenario: Slots for tomorrow
- **WHEN** the storefront asks for tomorrow's pickup slots and opening hours are 10–17
- **THEN** it receives seven slots, 10–11 to 16–17, each available or full

#### Scenario: Full slot
- **WHEN** the 12–13 slot has as many paid or pending pickups as allowed
- **THEN** that slot is marked full and cannot be chosen

### Requirement: Delivery places found by town or postcode
The API SHALL suggest places on the shop's delivery list that match what a customer types: the start of a postcode or of a town name, without regard to case and to the Danish letters æ, ø and å being typed as such. Each suggestion SHALL give the postcode and the town. At most eight places SHALL be suggested, and nothing from outside the delivery list.

#### Scenario: Start of a town
- **WHEN** a customer types "hol"
- **THEN** the suggestions include "4300 Holbæk"

#### Scenario: Start of a postcode
- **WHEN** a customer types "43"
- **THEN** the suggestions include the places whose postcode starts with 43, such as 4300 Holbæk and 4340 Tølløse

#### Scenario: Not on the list
- **WHEN** a customer types "Aarhus"
- **THEN** there are no suggestions

### Requirement: Occasion photos stored with the shop's data
Photos uploaded in the back office SHALL be stored with the shop's own data, so they are part of its backup and move with it, and SHALL be served at the sizes the storefront asks for. An uploaded photo SHALL be at most 1 MB after resizing on the phone; the server SHALL refuse anything larger or anything that is not a JPEG, PNG or WebP image.

#### Scenario: Oversized upload
- **WHEN** a 6 MB file is sent to the photo upload
- **THEN** it is refused and nothing is stored

### Requirement: An occasion can count as a funeral
Each occasion SHALL say whether its deliveries count as funeral deliveries, which have their own daily limit. Bisættelse counts as a funeral in the placeholder catalogue.

#### Scenario: Funeral flag
- **WHEN** an occasion is marked as counting as a funeral
- **THEN** its deliveries count against the funeral limit, not the ordinary delivery limit

### Requirement: The featured occasion is published
The catalogue SHALL publish which visible occasion the owner has chosen for the front page, or none, in which case the storefront features the first occasion.

#### Scenario: Featured occasion hidden
- **WHEN** the featured occasion is hidden from the shop
- **THEN** the API publishes no featured occasion and the storefront falls back to the first visible one

### Requirement: Orders for the next day close the evening before
When the shop has a cut-off for the next day (18:00 in Danish time, set in the back office), the next day SHALL be offered only to orders placed before it; after it, the first date offered SHALL be the day after. Checkout SHALL check the same rule. Orders the owner registers herself are not bound by it.

#### Scenario: Ordering late in the evening
- **WHEN** a customer orders at 23:50 on Monday with a cut-off of 18:00 the day before
- **THEN** Tuesday is not offered and Wednesday is the first date
