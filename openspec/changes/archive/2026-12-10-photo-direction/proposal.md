# Proposal: photo-direction

## Why

**Problem.** The first test batch of Nikita's photos (8–9 Dec) showed four things the shop cannot handle yet:
- **Size and colour.** Each bouquet has one photo, so a customer choosing Stor sees the same picture as for Lille. That is exactly the question P6 says customers try to answer from photos (42 % judge size from images, Baymard).
- **Hero.** The front-page hero is cropped out of the product photo (DD-56), and a cutout on a gradient does not make a good wide hero.
- **Backgrounds.** Her raw photos have uneven, yellow backgrounds that clash with the warm palette.
- **"Foto kommer".** On bouquets with no photo yet, the skeleton wave runs forever, which reads as "still loading" (the trade-off DD-26 admitted).

**Conclusion (Felix, 8–9 Dec).**
- One photo per size, each a cutout placed on one warm gradient through a fixed template, so the sizes stay comparable.
- A dedicated hero photo per bouquet.
- A still "Foto kommer" (variant B), with the wave kept only for real loading.

**Success measure.**
- In the usability test, people estimate the size of Lille and Stor from the photos and come within one size of the truth (P6's own check).
- Nobody waits for a photo that is not coming (DD-26's test, now answerable).
- The photos of all six occasions read as one collection in a side-by-side screenshot.

## What Changes

- **A photo per size.** Each occasion gets three product photos, one each for Lille, Mellem and Stor. The occasion page shows the selected size's photo and swaps it when the visitor picks another size, as does the cart line. A size without its own photo shows the Mellem photo.
- **Cards show Mellem** (Felix, 9 Dec: "mellem, not the smallest"). This is the size the occasion page opens on, so the card and the page show the same picture.
- **A hero photo per bouquet.** The front-page hero shows the featured bouquet's own hero photo. Without one it falls back to the Mellem photo, then to the photo of Nikita at her shop. This builds on DD-56 rather than reversing it: the hero still follows "Skift", and it is not a separate front-page photo.
- **Four photo slots in the back office** (Felix, 9 Dec): Lille, Mellem, Stor and Forside, each taken on the phone with its own alt text. Each occasion's current photo becomes its Mellem photo.
- **One photo ground.** A new role token `--photo-ground` holds the warm gradient F (#E3D3BD to #CBB597). It replaces Linen behind every photo area, so a loading photo and a finished cutout share the same ground.
- **"Foto kommer", variant B.** Where there is no photo: a Phosphor Light tulip in Sand and the words "Foto kommer" on the photo ground, standing still. The skeleton wave runs only while a real photo is loading.
- **The template and shooting rule become part of the brand guide.** These are the Figma template "SKABELON · Produktfoto 1600×2000" and the fixed camera distance. Cutouts are Felix's service after hand-over.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `catalog`: photos carry a size, and there is a new hero role. The list and occasion responses expose the Mellem photo and the hero photo.
- `storefront`:
  - the hero's source and fallback;
  - cards show the Mellem photo;
  - the occasion page and cart show the chosen size's photo;
  - photo areas use the photo ground, with the wave only while loading;
  - "Foto kommer" gets its icon.
- `back-office`: the photo requirement becomes four named slots (Lille, Mellem, Stor, Forside).
- `brand-identity`: imagery gets a fixed photo ground and a product-photo template.

## Impact

- **Backend.**
  - Migration: `occasion_photos` gets a nullable size column, and the photo role enum gains `hero`; existing main photos become Mellem.
  - Catalogue queries and routes.
  - The back-office photo upload, which takes a slot.
  - Seed and tests.
- **Frontend.**
  - `photo.tsx` and its CSS (ground, wave, placeholder).
  - `hero.ts`.
  - The occasion page and order form, which share the selected size.
  - The occasion card, cart line and back-office occasion form.
  - The tokens: `frontend/src/styles/tokens.css` and `ref/brand/tokens.css`.
- **Docs.**
  - A new DD entry; amendments to DD-05, DD-26 and DD-56; P6 in `ref/Design-Rationale.md`; the brand guide's imagery section.
  - The contrast table, regenerated.
  - A photo-rights row in `docs/handover.md`, and updates to `docs/design/stand-ins.md`.
  - A process note.
- **Order of work.** The storefront-polish and security-headers branches touch the same files (front page, occasion page, decision log). This branch is updated from `DevEnv` after they merge, before building.
- **Out of scope.** A custom size and amount on the till (a separate change), the editable marquee (ideas list), and loading the real photos and prices (end of project).
