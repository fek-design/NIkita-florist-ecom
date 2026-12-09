# Spec Delta: brand-identity

## ADDED Requirements

### Requirement: One photo ground and a product-photo template
The tokens SHALL define one photo-ground role: the warm gradient F, #E3D3BD at the top to #CBB597 at the bottom. Every photo area and product photo SHALL use it. The brand guide and the Figma Brand Guide SHALL describe the product-photo template (1600×2000, gradient F, the cutout placed uncropped and unscaled) and the fixed shooting distance that keeps sizes comparable.

#### Scenario: Text on the photo ground
- **WHEN** the contrast table is regenerated
- **THEN** Ink text on the top colour of the photo ground meets 4.5:1, and the Sand icon on it meets 3:1

#### Scenario: A new product photo
- **WHEN** Felix places a new transparent cutout in the template without moving or scaling it
- **THEN** the exported 1600×2000 photo has the same ground, and the bouquet sits at the same scale as every other product photo
