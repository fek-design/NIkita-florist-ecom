## MODIFIED Requirements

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


## REMOVED Requirements

### Requirement: Sales overview
**Reason**: Felix's v2 replaced the "Salg" screen (B7) with a monthly email (E2): an overview she does not have to remember to open (DD-16).
**Migration**: The month's sales arrive by email on the first morning of the next month; see "Monthly sales by email".

### Requirement: Quick product upkeep
**Reason**: The catalogue is occasions in three sizes (catalog spec), not free products; upkeep is the new requirement "Occasions kept up from the phone".
**Migration**: Edit occasions in "Anledninger".

### Requirement: Categories managed in place
**Reason**: Occasions are the only grouping (owner interview 16 Nov, concept C); there are no categories.
**Migration**: None needed.

## ADDED Requirements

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
Editing an occasion SHALL let the owner take or choose a photo on her phone, give it alt text and a role (main, size or detail), remove or reorder photos, and save. The photo SHALL be resized on the phone before upload.

#### Scenario: New photo from the phone
- **WHEN** the owner takes a 12-megapixel photo for an occasion and saves it as the main photo
- **THEN** the photo is stored at a web size and replaces the stand-in on the storefront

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
