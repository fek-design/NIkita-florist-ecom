## ADDED Requirements

### Requirement: Occasion photos stored with the shop's data
Photos uploaded in the back office SHALL be stored with the shop's own data, so they are part of its backup and move with it, and SHALL be served at the sizes the storefront asks for. An uploaded photo SHALL be at most 1 MB after resizing on the phone; the server SHALL refuse anything larger or anything that is not a JPEG, PNG or WebP image.

#### Scenario: Oversized upload
- **WHEN** a 6 MB file is sent to the photo upload
- **THEN** it is refused and nothing is stored

### Requirement: An occasion can count as a funeral
Each occasion SHALL say whether its deliveries count as funeral deliveries, which have their own daily limit. Bisættelse counts as a funeral in the placeholder catalogue.

#### Scenario: Funeral flag
- **WHEN** an occasion is marked as counting as a funeral
- **THEN** its deliveries count against the funeral limit, not the ordinary delivery limit

### Requirement: The featured occasion is published
The catalogue SHALL publish which visible occasion the owner has chosen for the front page, or none, in which case the storefront features the first occasion.

#### Scenario: Featured occasion hidden
- **WHEN** the featured occasion is hidden from the shop
- **THEN** the API publishes no featured occasion and the storefront falls back to the first visible one
