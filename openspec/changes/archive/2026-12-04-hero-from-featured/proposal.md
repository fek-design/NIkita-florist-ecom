# Proposal: hero-from-featured

## Why

Since 4 Dec the shop has a public production deployment, and its front page hero is a fixed stand-in (`hero.jpg`) that `docs/design/stand-ins.md` marks as **not allowed publicly**: a stock picture that looks like a competitor's campaign photo. The other stock stand-ins (`lille`, `mellem`, `stor`) would also appear in production as soon as a bouquet without a photo is made visible. At the same time the hero has no link to what the owner sells: she chooses "Månedens buket" in the back office, but the large photo above it never changes.

## What Changes

- The front page hero shows the **main photo of the featured bouquet** ("Månedens buket", DD-04, chosen with "Skift" in Anledninger, DD-52), cropped automatically to the hero's shape. She changes it by choosing another bouquet or replacing that bouquet's photo; no new screen (Felix, 4 Dec).
- **Fallback (Felix, 4 Dec, option b):** when no bouquet is shown or the featured one has no photo, the hero shows the photo of Nikita in front of her shop, the one image cleared for launch (Felix, 2 Dec, `docs/design/stand-ins.md`).
- **Stock stand-ins never reach production:** in production builds a bouquet without a photo shows the Linen "Foto kommer" area, as the storefront spec already requires; previews and local runs keep the stand-ins for testing.
- The `hero.jpg` stand-in is no longer used by the front page and is removed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `storefront`: the front page requirement names where the hero photo comes from and its fallback; the placeholder requirement states that stock stand-ins never appear in production.

## Impact

- Frontend only: the front page (`frontend/src/app/(shop)/page.tsx`), the stand-in helper (`frontend/src/lib/stand-ins.ts`) and its callers (occasion card, occasion page, order form, cart), `frontend/public/stand-ins/hero.jpg`.
- No backend, API or database change: `GET /occasions` already returns the featured slug and each occasion's main photo.
- Docs: `docs/design/stand-ins.md`, a decision-log entry, a process note.
