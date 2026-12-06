## ADDED Requirements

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
The shop SHALL serve a help page at `/hjaelp` with the most asked questions and short answers, grouped by topic (delivery, payment and prices, complaints, your data), each linking to the matching section of the terms or the privacy policy where one exists. Answers stating a fee, time or day SHALL read it from the shop's settings. The page SHALL end with the shop's phone and email. The footer SHALL link to it next to the terms and the privacy policy.

#### Scenario: From the footer
- **WHEN** a visitor taps "Hjælp" in the footer
- **THEN** the help page opens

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

## MODIFIED Requirements

### Requirement: Findable pages
Every page SHALL have its own Danish title and description. The site SHALL serve `sitemap.xml` with the front page, the category page, every visible occasion page, the help page, the terms and the privacy policy, and `robots.txt` that allows search engines and AI crawlers and points to the sitemap. Each occasion page SHALL carry product data with the price range in DKK. Business data (name, address, CVR, phone) SHALL NOT be published until the owner's real details exist.

#### Scenario: Sitemap
- **WHEN** a crawler fetches `/sitemap.xml`
- **THEN** it lists the front page, the category page, every visible occasion page, the help page, the terms and the privacy policy, and not the cart, checkout, order or status pages

#### Scenario: Product data
- **WHEN** a crawler reads an occasion page
- **THEN** it finds product data with the lowest and highest tier price in DKK
