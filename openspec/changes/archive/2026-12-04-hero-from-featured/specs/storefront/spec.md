## MODIFIED Requirements

### Requirement: Front page leads with a featured bouquet and the top occasions
The front page SHALL follow Felix's design (DD-01), in this order: hero photo, one featured bouquet (DD-04), the four best-selling visible occasions, a "Se alle" button to the category page, and "Besøg Nikita". The hero photo SHALL be the main photo of the featured bouquet, cropped to fill the hero without distortion, with that photo's alt text. When no bouquet is featured or shown, or the featured bouquet has no photo, the hero SHALL show the photo of the owner in front of her shop. Each occasion card SHALL show its main photo or a Linen placeholder, its name and its lowest price ("fra 250 kr."). Until orders exist, the owner's sort order SHALL stand in for best-selling.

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
- **WHEN** the owner chooses another bouquet with "Skift", or saves a new main photo for the featured bouquet
- **THEN** the front page hero shows that bouquet's main photo the next time the page is opened, filling the hero without being stretched

#### Scenario: Hero without a bouquet photo
- **WHEN** no bouquet is visible, or the featured bouquet has no photo
- **THEN** the hero shows the photo of the owner in front of her shop, and never a stock stand-in

### Requirement: Placeholder content is marked
Any occasion, price or delivery fact that the API marks as a placeholder SHALL be shown with a visible "Eksempel" label, and photo areas without owner photos SHALL say that the photo is coming. Stock stand-in photos MAY fill photo areas on local runs and preview deployments only; a production deployment SHALL never show one.

#### Scenario: Seeded catalogue
- **WHEN** the front page shows the seeded occasions
- **THEN** each card carries the "Eksempel" label

#### Scenario: Bouquet without a photo in production
- **WHEN** a visible bouquet has no photo and the shop runs as a production deployment
- **THEN** its card, occasion page and cart line show the Linen area saying the photo is coming, not a stand-in
