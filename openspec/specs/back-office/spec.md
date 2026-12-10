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
The back office SHALL only be reachable after the owner signs in with a passkey on her device ("Log ind med Face ID"), which counts as two factors (DD-20). When no passkey is available, she SHALL be able to sign in with her password and a 6-digit code sent to her login email, valid for 5 minutes and for one use; a new passkey can then be added. A session SHALL last 30 days on that device unless she signs out. Repeated wrong codes or passwords SHALL be slowed down: five wrong passwords within 15 minutes SHALL pause the password sign-in for 15 minutes on devices she has not signed in on before, while the passkey and her known devices keep working; five wrong passwords from a known device SHALL make it unknown. No customer-facing page SHALL link to the back office.

#### Scenario: Not signed in
- **WHEN** someone opens a back-office address without a valid session
- **THEN** they see the sign-in screen and no shop data

#### Scenario: Passkey
- **WHEN** the owner taps "Log ind med Face ID" on her phone and confirms with her face
- **THEN** "I dag" opens, without a password or a code

#### Scenario: Second factor required
- **WHEN** the owner enters a correct password on a device without her passkey
- **THEN** she is asked for the 6-digit code emailed to her login email before any back-office screen opens, and only the right code within 5 minutes opens it

#### Scenario: Guessing the code
- **WHEN** a wrong code is entered five times
- **THEN** that code stops working and a new one must be requested

### Requirement: Orders sorted by delivery date
The first screen, "I dag", SHALL list today's deliveries and pickups, then tomorrow's and the following days', sorted by delivery date and, for pickups, by time slot, not by order time. Each day SHALL show its count against its limits ("Levering 3 af 5 · Begravelse 1 af 10 · Afhentning 2"). Each row SHALL show delivery or pickup with its slot, the occasion and size, the postcode or "Butikken", and whether it came from the web, the phone or the counter. There SHALL be no status buttons (DD-17): the printed slip on the pinboard is the order's status.

#### Scenario: Morning check
- **WHEN** the owner opens the back office
- **THEN** the first screen lists today's orders with the day's counts, followed by tomorrow's

### Requirement: Order handling from one screen
An order's detail SHALL show everything needed to make and deliver it: each bouquet with its size, wish and card message in full, the recipient and address with what to do if nobody is home and the latest time, or the pickup slot, the buyer's name, phone and email with call and mail links, and whether it is paid. It SHALL offer "Print seddel" for this order.

#### Scenario: Making the bouquet
- **WHEN** the owner opens an order with a card and a wish
- **THEN** she sees the card message and the wish in full, large enough to read at the bench

#### Scenario: Printing a slip
- **WHEN** the owner taps "Print seddel"
- **THEN** the order's slip goes to the printer, or, without one, opens ready for the device's print dialog

### Requirement: Budget tiers and daily capacity
The owner SHALL be able to set, in "Levering og kapacitet": the delivery fee, the card price, the delivery weekdays, the same-day cut-off (00:00 for orders by the day before), the opening hours per weekday, closed dates with a reason, the postcodes of the delivery zone, deliveries per day, funeral deliveries per day, and pickups per hour slot. Changes SHALL apply to new orders at once and never alter orders already placed.

#### Scenario: Full day
- **WHEN** the deliveries for a date reach the limit she set
- **THEN** the storefront no longer offers that date for delivery, while pickup on that date can still be chosen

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

### Requirement: Monthly sales by email
On the first morning of each month the owner SHALL receive an email with the month just ended (E2 in Felix's v2, replacing the screen B7): the number of orders and the revenue incl. moms, the month before beside it, how many were delivered and how many picked up, and the occasions by number sold. Orders from the web, the phone and the counter SHALL all count; expired and refunded orders SHALL NOT. It SHALL be sent once per month. Accounting stays in her bookkeeping.

#### Scenario: The first of the month
- **WHEN** the morning job runs on 1 December
- **THEN** the owner receives one email with November's orders and revenue next to October's

#### Scenario: Sending failed
- **WHEN** the email could not be sent on the 1st
- **THEN** it is tried again the next morning, and she still receives it once

### Requirement: Occasions kept up from the phone
"Anledninger" SHALL list the occasions in the owner's order with their main photo and lowest price, and one-tap toggles "Vis i shoppen" and "Udsolgt" that change the storefront at once. Editing an occasion SHALL let her change the name, intro, description, the price and size text of each tier, and whether it counts as a funeral. One save button SHALL publish the changes.

#### Scenario: Sold out for today
- **WHEN** the owner taps "Udsolgt" on an occasion in the list
- **THEN** the storefront shows it as sold out in words, without her opening the occasion

### Requirement: Photos taken on the phone
Editing an occasion SHALL show four photo slots, named Lille, Mellem, Stor and Forside. For each slot the owner SHALL be able to take or choose a photo on her phone, give it alt text, replace it or remove it, and save. An empty Lille or Stor slot SHALL say that the Mellem photo is shown instead; an empty Forside slot SHALL say the same for the front page. The photo SHALL be resized on the phone before upload.

#### Scenario: New photo from the phone
- **WHEN** the owner takes a 12-megapixel photo for an occasion and saves it in the Mellem slot
- **THEN** the photo is stored at a web size and replaces the stand-in on the storefront

#### Scenario: Photo for one size
- **WHEN** the owner saves a photo in the Stor slot
- **THEN** visitors who select Stor on that occasion see it, and the card still shows the Mellem photo

#### Scenario: Front-page photo
- **WHEN** the owner saves a photo in the Forside slot of the featured bouquet
- **THEN** the front page hero shows it the next time the page is opened

#### Scenario: Removing a photo
- **WHEN** the owner removes the Lille photo and saves
- **THEN** the slot shows that the Mellem photo is used, and the stored photo is deleted

### Requirement: Orders registered by the owner
"+ Ny ordre" SHALL register orders that do not come through the webshop (DD-21). *I butikken nu* SHALL record a sale in the shop with one tap after choosing occasion and size, with no slip. *Telefon* SHALL be pickup only, with occasion, size, optional card and wish, day and time slot, name and phone, paid at pickup; it SHALL get the same slip as a web order. Both SHALL count against the same limits and in the sales overview.

#### Scenario: Phone order
- **WHEN** the owner registers a phone order for pickup tomorrow at 14–15 with a card
- **THEN** the slip prints, the 14–15 slot has one place fewer, and the order shows on tomorrow's list as "Telefon"

### Requirement: Featured bouquet chosen by the owner
"Anledninger" SHALL let the owner choose which occasion the front page recommends under "Månedens buket" (DD-23). Without a choice, the first occasion in her order SHALL be featured (DD-04).

#### Scenario: Changing the recommendation
- **WHEN** the owner marks "Bisættelse" as "På forsiden nu"
- **THEN** the front page recommends Bisættelse within a few minutes
