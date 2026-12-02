# back-office Specification

## Purpose
Lets the florist run the webshop from her phone, between bouquets, without a computer. Covers sign-in, orders, product upkeep, budget tiers and capacity, and a sales overview. The back office must take less of her time than the phone orders it replaces.

## Requirements

### Requirement: Usable on a phone
Every back-office screen SHALL work at 390 px wide, one-handed. It SHALL use tap targets of at least 44 px and no hover-only actions, the same mobile rules as the storefront (P1).

#### Scenario: Owner works from her phone
- **WHEN** the owner opens any back-office screen on a 390 px wide phone
- **THEN** every action on it is reachable without horizontal scrolling or zooming

### Requirement: Protected sign-in
The back office SHALL only be reachable after the owner signs in with two factors. The main way SHALL be a passkey (Face ID or fingerprint on her phone), which counts as both factors (DD-20). Password plus a one-time code SHALL remain for a new phone and as the fallback. No customer-facing page SHALL link to the back office.

#### Scenario: Not signed in
- **WHEN** someone opens a back-office address without a valid session
- **THEN** they see the sign-in screen and no shop data

#### Scenario: Second factor required
- **WHEN** the owner enters a correct password
- **THEN** she is asked for a one-time code before any back-office screen opens

#### Scenario: Passkey
- **WHEN** the owner taps "Log ind med Face ID" on a phone where her passkey is set up
- **THEN** the "I dag" screen opens after one touch, with no password or code

### Requirement: Orders sorted by delivery date
The order list SHALL open on today's deliveries and pickups, then upcoming days, sorted by delivery date, not by order time. Each row SHALL show the time window, the delivery or pickup type, the product or budget tier, and the status.

#### Scenario: Morning check
- **WHEN** the owner opens the back office
- **THEN** the first screen lists today's orders with how many there are, followed by tomorrow's

### Requirement: Order handling from one screen
An order's detail SHALL show everything needed to make and deliver it: the bouquet or budget and wishes, the card message, the recipient and address, and the buyer's contact. It SHALL let her print the slip again. It SHALL NOT ask her to change a status: the slip on the pinboard is the status (DD-17).

#### Scenario: Making the bouquet
- **WHEN** the owner opens an order
- **THEN** she sees the card message in full, and there is no status to change

#### Scenario: Printing a slip
- **WHEN** the owner taps "Print sedlen igen"
- **THEN** she gets the order slip again, with recipient, address, date, latest time or pickup slot, and card message

### Requirement: Quick product upkeep
The owner SHALL be able to add or edit a product from her phone: take or pick a photo, set name, price, category and sizes, and publish. Sold out and hidden SHALL be one-tap toggles in the product list.

#### Scenario: New product in under a minute
- **WHEN** the owner adds a product with a photo, a name, one price and a category
- **THEN** it can be published without filling in any other field

#### Scenario: Sold out for today
- **WHEN** the owner taps the sold-out toggle on a product in the list
- **THEN** the storefront shows it as sold out in words, without her opening the product

### Requirement: Categories managed in place
The owner SHALL be able to create, rename, reorder and hide categories. She SHALL be able to assign a product to a category while editing that product.

#### Scenario: New seasonal category
- **WHEN** the owner adds the category "Jul" while editing a product
- **THEN** the category exists and the product is in it, without leaving the product form

### Requirement: Budget tiers and daily capacity
The owner SHALL be able to set the budget bouquet tiers (price and short description), whether a free amount is allowed and its minimum, the number of orders she accepts per day, the order cut-off time, and closed days.

#### Scenario: Full day
- **WHEN** the orders for a date reach the daily capacity she set
- **THEN** the storefront no longer offers that date

#### Scenario: Closed day
- **WHEN** the owner marks a date as closed
- **THEN** customers cannot choose that date for delivery or pickup

### Requirement: Orders arrive on paper
Every new order SHALL produce a printed order slip for the owner's pinboard, laid out for an 80 mm receipt printer: delivery or pickup, the date in large type, the latest time or pickup slot, the bouquet and size, the card message in a frame, the recipient and address, what to do if nobody is home, and the buyer's name and phone (DD-16). Until a receipt printer is installed, the order email to the owner SHALL carry the same slip so she can print it.

#### Scenario: New order without a receipt printer
- **WHEN** a customer pays for an order and no receipt printer is set up
- **THEN** the owner receives an email that prints as the order slip, without opening the back office

### Requirement: Morning sheet
At 7:00 on each delivery day the owner SHALL receive an A4 morning sheet listing the day's deliveries by postcode and pickups by time slot, with a box to tick for each (DD-16).

#### Scenario: Day with orders
- **WHEN** it is 7:00 on a day with three deliveries and two pickups
- **THEN** the morning sheet lists the three deliveries by postcode and the two pickups by slot

### Requirement: Monthly sales email
The owner SHALL receive the sales overview as an email on the first day of each month: the number of orders and revenue incl. moms for the month next to the month before, deliveries against pickups, and the most-sold occasions. It is an overview only; accounting stays in her bookkeeping system. The back office SHALL NOT need a sales screen (DD-16).

#### Scenario: New month
- **WHEN** a new month starts
- **THEN** the owner receives last month's orders and revenue next to the month before, without opening the back office

### Requirement: Orders taken in the shop or by phone
The owner SHALL be able to register an order that does not come through the webshop from the "I dag" screen, in the order of a till: type, occasion, size, an optional comment, and for phone orders the pickup slot, name, phone and whether it is paid (DD-21). Phone orders SHALL be pickup only, and no payment SHALL run through the system.

#### Scenario: Phone order
- **WHEN** the owner registers a phone order for Bisættelse, Mellem, tomorrow 14–15, paid at pickup
- **THEN** a slip prints, the 14–15 slot has one place fewer online, and the order is on tomorrow's morning sheet

#### Scenario: Sale over the counter
- **WHEN** the owner registers a sale in the shop for now
- **THEN** it is counted in today's figures without printing a slip

### Requirement: Registered orders count like web orders
An order registered in the shop or by phone SHALL count against the day's capacity and its pickup slot, print the same order slip, and appear on the morning sheet and in the monthly figures, marked as taken in the shop.

#### Scenario: Slot fills up
- **WHEN** the last place in a pickup slot is taken by a phone order
- **THEN** the webshop shows that slot as full
