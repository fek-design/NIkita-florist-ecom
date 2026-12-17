# Spec Delta

## MODIFIED Requirements

### Requirement: One photo ground and a product-photo template
The tokens SHALL define one photo-ground role: the warm gradient F, #E3D3BD at the top to #CBB597 at the bottom. Every photo area SHALL use it as its background, and every product photo made with the template SHALL have it baked in. The brand guide and the Figma Brand Guide SHALL describe the product-photo template (1600×2000, gradient F, the cutout placed uncropped and unscaled) and the fixed shooting distance that keeps sizes comparable, as the recommended way to make product photos. Cutouts SHALL NOT be described as a service that continues after hand-over: the owner's own photos, uploaded without a cutout, SHALL be accepted and shown in the same photo areas.

#### Scenario: Text on the photo ground
- **WHEN** the contrast table is regenerated
- **THEN** Ink text on the top colour of the photo ground meets 4.5:1, and the Sand icon on it meets 3:1

#### Scenario: A new product photo
- **WHEN** someone places a new transparent cutout in the template without moving or scaling it
- **THEN** the exported 1600×2000 photo has the same ground, and the bouquet sits at the same scale as every other product photo

#### Scenario: A photo uploaded without a cutout
- **WHEN** the owner uploads her own photo of a bouquet on her own background
- **THEN** the shop shows it in the photo area like any other photo, and the brand guide and hand-over sheet say only that the uniform ground is lost, not that the photo is wrong
