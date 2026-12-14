# Spec Delta: catalog

## MODIFIED Requirements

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
