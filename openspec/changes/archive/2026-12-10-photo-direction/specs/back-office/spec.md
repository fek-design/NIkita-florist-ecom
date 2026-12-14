# Spec Delta: back-office

## MODIFIED Requirements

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
