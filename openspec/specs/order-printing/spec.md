# order-printing Specification

## Purpose
TBD - created by archiving change owner-back-office. Update Purpose after archive.

## Requirements

### Requirement: Slips print by themselves
When an order is paid, or registered by phone, its slip SHALL be queued for the shop's receipt printer, which fetches it from the backend by Star CloudPRNT, so that no computer has to stay on. Each slip SHALL print once; a slip the printer did not confirm SHALL be offered again. The printer SHALL identify itself with a secret only the shop's printer knows, and nothing else SHALL be able to fetch slips.

#### Scenario: Paid at night
- **WHEN** an order is paid while the shop is closed and the printer is on
- **THEN** its slip is printed and cut within a minute, once

#### Scenario: A stranger asks for slips
- **WHEN** a request without the printer's secret asks the print endpoint for work
- **THEN** it receives nothing and no slip is marked as printed

### Requirement: The morning print as the fallback
"I dag" SHALL offer "Print dagens sedler", which prints the slips of all of today's deliveries and pickups on the printer, or opens them together for the device's print dialog when no printer is connected. A morning sheet listing the day's orders SHALL be queued for the printer at about 06:30.

#### Scenario: Printer was off
- **WHEN** the printer was off overnight and the owner taps "Print dagens sedler" in the morning
- **THEN** every slip for today prints, including those already printed before, each marked "Kopi"

### Requirement: The slip fits the pinboard and the card
A slip SHALL be laid out for 80 mm paper and read just as well on A4: the day and time or slot in large type, each bouquet with its wish, the card text in a dashed box marked to cut out, the recipient or "Afhentning", the buyer and whether it is paid.

#### Scenario: Card to cut out
- **WHEN** a slip with a card prints
- **THEN** the card text stands alone in a dashed box with "✂ KLIP UD"
