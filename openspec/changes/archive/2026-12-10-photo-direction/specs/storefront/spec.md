# Spec Delta: storefront

## MODIFIED Requirements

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


### Requirement: Images load without jumps
Every photo SHALL have its dimensions reserved and the photo ground (the warm gradient token) behind it, so nothing on the page moves when it arrives (P7). A soft wave SHALL run over the ground only while a photo is loading, and SHALL stop when it has loaded, and never run for visitors who ask for reduced motion. Photos below the first screen SHALL load only as the visitor scrolls towards them; the hero photo SHALL load first.

#### Scenario: Slow connection
- **WHEN** the front page loads on a slow connection
- **THEN** each photo's place is shown as a photo-ground area of the final size with the wave running, and the layout does not shift when the photo appears

#### Scenario: Photo has loaded
- **WHEN** a photo has finished loading
- **THEN** no wave runs behind or over it

### Requirement: Placeholder content is marked
Any occasion, price or delivery fact that the API marks as a placeholder SHALL be shown with a visible "Eksempel" label. A photo area without an owner photo SHALL show a still placeholder: a tulip icon in Sand and the words "Foto kommer" on the photo ground, with no wave. Stock stand-in photos MAY fill photo areas on local runs and preview deployments only; a production deployment SHALL never show one.

#### Scenario: Seeded catalogue
- **WHEN** the front page shows the seeded occasions
- **THEN** each card carries the "Eksempel" label

#### Scenario: Bouquet without a photo in production
- **WHEN** a visible bouquet has no photo and the shop runs as a production deployment
- **THEN** its card, occasion page and cart line show the still "Foto kommer" placeholder on the photo ground, not a stand-in and not a running wave

## ADDED Requirements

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
