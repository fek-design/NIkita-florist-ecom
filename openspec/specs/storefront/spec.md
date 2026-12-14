# storefront Specification

## Purpose
The pages a customer uses to choose flowers on a phone: the occasions, one occasion with its three tiers and the delivery choice, and the cart. They show the shop's real rules and prices from the catalogue and keep the cart between visits.

## Requirements

### Requirement: Front page leads with a featured bouquet and the top occasions
The front page SHALL follow Felix's design (DD-01), in this order: hero photo, one featured bouquet (DD-04), the four best-selling visible occasions, a "Se alle" button to the category page, and "Besøg Nikita". The hero photo SHALL be the featured bouquet's hero photo, or without one its Mellem photo, cropped to fill the hero without distortion, with that photo's alt text. When no bouquet is featured or shown, or the featured bouquet has neither photo, the hero SHALL show the photo of the owner in front of her shop. Each occasion card SHALL show its Mellem photo or the "Foto kommer" placeholder, its name and its lowest price ("fra 250 kr."). Until orders exist, the owner's sort order SHALL stand in for best-selling.

#### Scenario: Front page on a phone
- **WHEN** a visitor opens the front page at 390 px wide
- **THEN** the featured bouquet and four occasions appear in that order, with their lowest prices, without horizontal scrolling

#### Scenario: Before any orders
- **WHEN** no orders exist yet
- **THEN** the four occasions shown are the first four in the owner's sort order

#### Scenario: Sold out
- **WHEN** an occasion is sold out
- **THEN** its card says "Udsolgt" in text, not only by colour or opacity

#### Scenario: Hero follows the featured bouquet
- **WHEN** the owner chooses another bouquet with "Skift", or saves a new hero photo for the featured bouquet
- **THEN** the front page hero shows that bouquet's hero photo the next time the page is opened, filling the hero without being stretched

#### Scenario: Featured bouquet without a hero photo
- **WHEN** the featured bouquet has a Mellem photo but no hero photo
- **THEN** the hero shows its Mellem photo

#### Scenario: Hero without a bouquet photo
- **WHEN** no bouquet is visible, or the featured bouquet has no hero and no Mellem photo
- **THEN** the hero shows the photo of the owner in front of her shop, and never a stock stand-in

#### Scenario: Card shows Mellem
- **WHEN** an occasion has photos for all three sizes
- **THEN** its card shows the Mellem photo

#### Scenario: Featured bouquet first under the hero
- **WHEN** a visitor opens the front page at 390 px wide
- **THEN** the first text under the hero is "Månedens buket", then the bouquet's name and its button, then the shop sentence

#### Scenario: Visiting the shop
- **WHEN** a visitor reaches "Besøg Nikita"
- **THEN** the address, the phone number and the opening hours each stand on their own row with an icon, the address opens the map and the phone row calls the shop, and the opening hours are read from the shop's settings

### Requirement: Category page with every occasion
The category page at `/anledninger` SHALL list every visible occasion in the same card style as the front page, ordered best-selling first (owner's order until orders exist). "Se alle" on the front page SHALL lead to it.

#### Scenario: See all
- **WHEN** a visitor taps "Se alle"
- **THEN** the category page lists every visible occasion (six in the placeholder catalogue)

### Requirement: Delivery facts are easy to find
The delivery fee, the delivery area, the same-day cut-off and that pickup is possible SHALL be stated in plain words, read from the delivery rules, on the occasion page with the delivery choice (P3, DD-14). The fee SHALL be shown as soon as a postcode is entered, before anything is added to the cart. The front page does not carry them.

#### Scenario: Fee before checkout
- **WHEN** a visitor has entered a postcode on the occasion page
- **THEN** the delivery fee is shown before anything is added to the cart

### Requirement: Images load without jumps
Every photo SHALL have its dimensions reserved and the photo ground (the warm gradient token) behind it, so nothing on the page moves when it arrives (P7). A soft wave SHALL run over the ground only while a photo is loading, and SHALL stop when it has loaded, and never run for visitors who ask for reduced motion. Photos below the first screen SHALL load only as the visitor scrolls towards them; the hero photo SHALL load first.

#### Scenario: Slow connection
- **WHEN** the front page loads on a slow connection
- **THEN** each photo's place is shown as a photo-ground area of the final size with the wave running, and the layout does not shift when the photo appears

#### Scenario: Photo has loaded
- **WHEN** a photo has finished loading
- **THEN** no wave runs behind or over it

### Requirement: Occasion page with three tiers
The occasion page SHALL be at `/anledning/<slug>` and SHALL show the name, intro, description, photos (or a placeholder area), and the three tiers with their prices including moms and sizes in words. Exactly one tier SHALL be selected at a time. An unknown or hidden occasion SHALL show a Danish not-found page with a link back to the occasions.

#### Scenario: Choosing a tier
- **WHEN** a visitor selects Stor
- **THEN** Stor is marked as selected (not by colour alone) and the price on the add button changes to Stor's price

#### Scenario: Unknown occasion
- **WHEN** a visitor opens `/anledning/findes-ikke`
- **THEN** the page answers 404 with a Danish message and a link to the front page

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

### Requirement: Card message per bouquet
The occasion page SHALL offer a card for each bouquet behind a link that states its price, "+ Tilføj et kort (20 kr.)", so the field is shown only to those who want a card. The message SHALL be at most 200 characters. A bouquet with a card message SHALL carry the card price, shown in the price summary before adding and in the cart; removing the text, or closing the card again, SHALL leave the bouquet without a card and without the price.

#### Scenario: No card wanted
- **WHEN** a visitor adds a bouquet without opening "+ Tilføj et kort (20 kr.)"
- **THEN** the bouquet is added without a card message and without the card price, and no card field was shown

#### Scenario: Card with a message
- **WHEN** a visitor adds Bisættelse Mellem (400 kr.) with a card message, for delivery to 4300
- **THEN** the summary reads 400 kr. + kort 20 kr. + levering 80 kr. = 500 kr. inkl. moms

#### Scenario: Message too long
- **WHEN** a visitor types more than 200 characters
- **THEN** the field shows how many characters remain and does not accept more

### Requirement: Cart kept across visits
The cart SHALL list each bouquet with occasion, tier, card message, unit price and quantity, and SHALL allow changing the quantity (1 to 10) and removing a bouquet. It SHALL survive a page reload and a closed tab on the same device.

#### Scenario: Reload
- **WHEN** a visitor adds a bouquet and reloads the cart page
- **THEN** the bouquet, its card message and the delivery choice are still there

#### Scenario: Quantity limits
- **WHEN** a visitor tries to set a quantity below 1 or above 10
- **THEN** the quantity stays within 1 to 10, and removing is a separate, labelled action

### Requirement: Cart totals with current prices
The cart SHALL show the delivery choice, the delivery fee (none for pickup), and the total including moms. Prices in the cart are for display: the cart SHALL refresh them from the catalogue when opened and say so if one has changed. Checkout SHALL be shown as coming, not as a working button, until the checkout exists.

#### Scenario: Totals
- **WHEN** the cart holds one Mellem Fødselsdag at 350 kr. for delivery to 4300
- **THEN** it shows 350 kr. for the bouquet, 80 kr. delivery and 430 kr. in total including moms

#### Scenario: Pickup
- **WHEN** the order is for pickup
- **THEN** no delivery fee is added

#### Scenario: Price changed since adding
- **WHEN** a bouquet's price in the catalogue differs from the price stored in the cart
- **THEN** the cart shows the current price and a short note that it was updated

#### Scenario: Unavailable bouquet
- **WHEN** a bouquet in the cart is now hidden or sold out
- **THEN** the cart marks it as unavailable and leaves it out of the total

### Requirement: Placeholder content is marked
Any occasion, price or delivery fact that the API marks as a placeholder SHALL be shown with a visible "Eksempel" label. A photo area without an owner photo SHALL show a still placeholder: a tulip icon in Sand and the words "Foto kommer" on the photo ground, with no wave. Stock stand-in photos MAY fill photo areas on local runs and preview deployments only; a production deployment SHALL never show one.

#### Scenario: Seeded catalogue
- **WHEN** the front page shows the seeded occasions
- **THEN** each card carries the "Eksempel" label

#### Scenario: Bouquet without a photo in production
- **WHEN** a visible bouquet has no photo and the shop runs as a production deployment
- **THEN** its card, occasion page and cart line show the still "Foto kommer" placeholder on the photo ground, not a stand-in and not a running wave

### Requirement: Findable pages
Every page SHALL have its own Danish title and description. The site SHALL serve `sitemap.xml` with the front page, the category page, every visible occasion page, the help page, the terms and the privacy policy, and `robots.txt` that allows search engines and AI crawlers and points to the sitemap. Each occasion page SHALL carry product data with the price range in DKK. Business data (name, address, CVR, phone) SHALL NOT be published until the owner's real details exist.

#### Scenario: Sitemap
- **WHEN** a crawler fetches `/sitemap.xml`
- **THEN** it lists the front page, the category page, every visible occasion page, the help page, the terms and the privacy policy, and not the cart, checkout, order or status pages

#### Scenario: Product data
- **WHEN** a crawler reads an occasion page
- **THEN** it finds product data with the lowest and highest tier price in DKK

### Requirement: Usable on a phone and by keyboard
Every storefront page SHALL work at 390 px wide without horizontal scrolling, with tap targets of at least 44 px. Every control SHALL be reachable and usable by keyboard with the brand's visible focus ring, every field SHALL have a visible label, and errors SHALL be shown under their field. Fonts SHALL load only from the shop's own address.

#### Scenario: Keyboard only
- **WHEN** a visitor uses only the keyboard from the front page to the cart
- **THEN** they can choose an occasion, a tier, delivery, a date, and add to the cart, and the focus is always visible

#### Scenario: No third-party fonts
- **WHEN** any storefront page loads
- **THEN** no font is requested from another address

### Requirement: Wishes per bouquet
The occasion page SHALL offer, behind a link "+ Ønsker til buketten", an optional field of at most 200 characters for wishes about the bouquet, with a line saying that the bouquet is bound with the season's flowers and the wish is followed as far as possible. The wish SHALL belong to that bouquet, and the cart SHALL show it with the bouquet.

#### Scenario: A colour wish
- **WHEN** a visitor opens "+ Ønsker til buketten", writes "Gerne hvide og grønne farver" and adds the bouquet
- **THEN** the cart shows the wish with that bouquet

#### Scenario: Two bouquets, two wishes
- **WHEN** a visitor adds two bouquets with different wishes
- **THEN** each wish stays with its own bouquet in the cart, the order and the slip

### Requirement: Terms of sale page
The shop SHALL serve its terms of sale at `/handelsbetingelser` as one whole page in Danish: a page heading, the date the terms apply from, a short summary box with the facts customers look for first, a contents list linking to each section, then the sections. Facts kept in the shop's settings or details (fee, cut-off, delivery days, card price, contact details, CVR) SHALL be read from there, never typed into the page; a detail not yet supplied SHALL read "(følger)".

#### Scenario: Seller identified
- **WHEN** a visitor opens `/handelsbetingelser`
- **THEN** the page names the seller with address, CVR-nr., phone and email, as stored in the shop details

#### Scenario: Fee follows the settings
- **WHEN** the owner changes the delivery fee in the back office
- **THEN** the terms page shows the new fee without a code change

#### Scenario: Jump to a section
- **WHEN** a visitor taps "Reklamation" in the contents list
- **THEN** the page scrolls to that section, below the sticky navbar

### Requirement: The terms cover what the law requires
The terms SHALL cover: the seller; prices including moms and payment; ordering and the order confirmation; delivery and pickup (area, fee, days, cut-off, nobody home); the right of withdrawal, why fresh flowers are exempt and that goods which do not spoil keep the 14 days; complaints about a bouquet (how and how soon, and what the customer can expect); the shop's own cancellations with a full refund; and where to complain (Forbrugerklagenævnet; the EU's closed dispute platform is not named).

#### Scenario: Withdrawal exemption explained
- **WHEN** a visitor reads the section on the right of withdrawal
- **THEN** it says in plain words that fresh flowers are exempt because they spoil quickly, and that goods that do not spoil keep the 14-day right

#### Scenario: Shop cancels
- **WHEN** a visitor reads what happens if the shop cannot deliver
- **THEN** the terms say the customer is told and gets the full amount back

### Requirement: Privacy policy page
The shop SHALL serve its privacy policy at `/privatlivspolitik` in the same layout as the terms: who is responsible; what is collected and why (buyer and recipient details, card text and wishes, payment through the provider without card numbers, the emails sent); the legal basis; which providers process it and where, including transfers outside the EU; how long it is kept; the visitor's rights and how to use them; and the right to complain to Datatilsynet.

#### Scenario: Rights and contact
- **WHEN** a visitor wants to see or delete their data
- **THEN** the page says how to ask (the shop's email and phone) and that they may complain to Datatilsynet

### Requirement: Cookies and local storage explained
The privacy policy SHALL have a section on cookies and local storage naming what the browser stores and why: the cart kept in the visitor's own browser, the owner's sign-in cookie, and the map that loads from its provider only after a click. The shop SHALL set no tracking or advertising cookies, so no consent banner is shown.

#### Scenario: No tracking stated
- **WHEN** a visitor reads the cookie section
- **THEN** it says the shop uses no tracking or advertising cookies, so there is nothing to accept, and names what the browser does store and why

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

### Requirement: Help questions narrow as the visitor types
A field at the top of the help page SHALL narrow the questions as the visitor types, matching common Danish wordings as well as the exact words. When nothing matches, the page SHALL say so and offer to call or write to the shop. Without scripts the page SHALL show every question.

#### Scenario: Filter by the visitor's own words
- **WHEN** a visitor types "penge tilbage" in the field
- **THEN** only the questions about refunds and withdrawal remain, without a page load

#### Scenario: Nothing matches
- **WHEN** a visitor types a word no question matches
- **THEN** the page says no question matched and shows the shop's phone and email

### Requirement: The photo follows the chosen size
The occasion page SHALL show the photo of the selected size and change it when the visitor selects another size, keeping its place and size so nothing moves. A size without its own photo SHALL show the Mellem photo, or, when there is none, another size's photo in the order Lille, Stor, so the page shows the same photo as the occasion's card. The page SHALL open on Mellem. A cart line SHALL show the photo of the size in it, with the same fallback.

#### Scenario: Switching to Stor
- **WHEN** a visitor on an occasion page with photos for all three sizes selects Stor
- **THEN** the photo changes to the Stor photo, with its alt text, and the layout does not shift

#### Scenario: Size without a photo
- **WHEN** an occasion has only a Mellem photo and the visitor selects Lille
- **THEN** the Mellem photo stays

#### Scenario: Cart line
- **WHEN** a Lille bouquet with its own Lille photo is in the cart
- **THEN** the cart line shows the Lille photo
