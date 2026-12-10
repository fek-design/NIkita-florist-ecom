## MODIFIED Requirements

### Requirement: Front page leads with a featured bouquet and the top occasions
The front page SHALL follow Felix's design (DD-01, V0.4 frame S1), in this order: hero photo, one featured bouquet (DD-04), the four best-selling visible occasions, a "Se alle" button to the category page, and "Besøg Nikita". On a phone the hero photo SHALL be 4:5. Directly under it, the featured bouquet SHALL show its label "Månedens buket", its name and its button, followed by the shop sentence as a quiet line; the shop sentence SHALL remain the page's main heading for search engines and screen readers. The hero photo SHALL be the main photo of the featured bouquet, cropped to fill the hero without distortion, with that photo's alt text. When no bouquet is featured or shown, or the featured bouquet has no photo, the hero SHALL show the photo of the owner in front of her shop. Each occasion card SHALL show its main photo at 4:5 or a Linen placeholder of the same size, its name and its lowest price ("fra 250 kr."). Until orders exist, the owner's sort order SHALL stand in for best-selling. "Besøg Nikita" SHALL show the shop's address, phone and opening hours as separate rows with an icon each, at least 44 px high; the address and phone rows SHALL be links, and the phone number SHALL NOT be repeated in the text above them.

#### Scenario: Front page on a phone
- **WHEN** a visitor opens the front page at 390 px wide
- **THEN** the featured bouquet and four occasions appear in that order, with their lowest prices, without horizontal scrolling

#### Scenario: Featured bouquet first under the hero
- **WHEN** a visitor opens the front page at 390 px wide
- **THEN** the first text under the hero is "Månedens buket", then the bouquet's name and its button, then the shop sentence

#### Scenario: Before any orders
- **WHEN** no orders exist yet
- **THEN** the four occasions shown are the first four in the owner's sort order

#### Scenario: Sold out
- **WHEN** an occasion is sold out
- **THEN** its card says "Udsolgt" in text, not only by colour or opacity

#### Scenario: Hero follows the featured bouquet
- **WHEN** the owner chooses another bouquet with "Skift", or saves a new main photo for the featured bouquet
- **THEN** the front page hero shows that bouquet's main photo the next time the page is opened, filling the hero without being stretched

#### Scenario: Hero without a bouquet photo
- **WHEN** no bouquet is visible, or the featured bouquet has no photo
- **THEN** the hero shows the photo of the owner in front of her shop, and never a stock stand-in

#### Scenario: Visiting the shop
- **WHEN** a visitor reaches "Besøg Nikita"
- **THEN** the address, the phone number and the opening hours each stand on their own row with an icon, the address opens the map and the phone row calls the shop, and the opening hours are read from the shop's settings

### Requirement: Delivery is chosen before adding
Before a bouquet can be added, the visitor SHALL choose delivery or pickup and a date from the available delivery dates. For delivery, the visitor SHALL enter a postcode or a town name in one field; while they type, the page SHALL suggest matching places from the shop's delivery list. The page SHALL say at once whether the shop delivers there and at what fee, and SHALL offer pickup when it does not (P3). The order has one delivery choice: if the cart already has one, the page SHALL start from it, and choosing a different one SHALL change it for the whole cart after the visitor confirms. Besides the quick choices, "Anden dato" SHALL open a month calendar (V0.4 frame S4-kalender) in which only available dates can be chosen; other days SHALL be shown struck through and not by colour alone, today SHALL be marked, the chosen day SHALL be shown as selected, and a note SHALL state the delivery weekdays from the shop's settings. The calendar SHALL be usable by keyboard and screen reader, and SHALL close with its close button or Escape, returning focus to "Anden dato".

#### Scenario: Postcode inside the zone
- **WHEN** a visitor chooses delivery and enters 4300
- **THEN** the page says that the shop delivers to Holbæk for 80 kr.

#### Scenario: Town name
- **WHEN** a visitor types "Vipp" and picks "4390 Vipperød" from the suggestions
- **THEN** the page says that the shop delivers to Vipperød and at what fee

#### Scenario: Town outside the zone
- **WHEN** a visitor types a town that is not on the delivery list, such as "Aarhus"
- **THEN** no place is suggested, and the page says the shop does not deliver there and offers pickup in the shop

#### Scenario: Postcode outside the zone
- **WHEN** a visitor enters 8000
- **THEN** the page says the shop does not deliver there and offers pickup in the shop

#### Scenario: Only real dates
- **WHEN** the visitor opens the date choice
- **THEN** only the dates from the available-dates rule can be chosen

#### Scenario: Another date from the calendar
- **WHEN** the visitor taps "Anden dato", moves to the next month and taps an available day
- **THEN** the calendar closes, "Anden dato" shows that day as chosen, and the pickup slots or delivery summary follow the new date

#### Scenario: Unavailable day
- **WHEN** the visitor taps a Sunday or a closed date in the calendar
- **THEN** nothing is chosen, and the day is shown struck through with the note explaining why

#### Scenario: Calendar by keyboard
- **WHEN** a keyboard user opens the calendar, moves with the arrow keys and presses Enter on an available day
- **THEN** that day is chosen, the calendar closes and focus returns to "Anden dato"

#### Scenario: Changing the delivery for the whole order
- **WHEN** the cart has delivery on one date and the visitor picks another date for a new bouquet
- **THEN** the page asks whether to move the whole order to the new date, and changes nothing unless the visitor confirms

### Requirement: Help page with the most asked questions
The shop SHALL serve a help page at `/hjaelp` with the most asked questions and short answers, grouped by topic (delivery, payment and prices, complaints, your data), each linking to the matching section of the terms or the privacy policy where one exists. Under "Mest spurgt" the first question SHALL be shown open and the others closed (V0.4 frame S11); a topic group SHALL NOT repeat a question already under "Mest spurgt". Answers stating a fee, time or day SHALL read it from the shop's settings. The page SHALL end with the shop's phone and email. The footer SHALL link to it next to the terms and the privacy policy.

#### Scenario: From the footer
- **WHEN** a visitor taps "Hjælp" in the footer
- **THEN** the help page opens

#### Scenario: First answer open
- **WHEN** a visitor opens `/hjaelp`
- **THEN** the first question under "Mest spurgt" shows its answer, and the other questions show only the question until tapped

#### Scenario: Answer leads to the terms
- **WHEN** a visitor opens the question on withdrawal
- **THEN** its answer links to the withdrawal section of `/handelsbetingelser`
