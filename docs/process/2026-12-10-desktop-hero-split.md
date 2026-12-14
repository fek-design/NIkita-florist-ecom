# Desktop hero: split, with a square photo

**Date:** 9–10 Dec 2026 · **Kind:** design fix (no OpenSpec change; it settles DD-67's open question) · **Branch:** `fix/desktop-hero-split` · **Decision:** [DD-69](../design-decisions.md)

## Goal

The desktop hero cut the bouquet: a 4:5 Forside photo in a band about 3.5:1. Felix asked for a fix that keeps the bouquet whole.

## Inputs

- The crop check of 9 Dec (`docs/design/implemented/2026-12-09-hero-photo-1280.png`).
- Felix's landscape shelf photo, simulated in the 1280 band with `sharp`: it still lost the top and bottom of the bouquet, so a wider photo alone was not enough.
- The occasion page's split (DD-64) and the 26 Nov desktop frame that had "Hero: foto 7 + anbefaling 5", rejected with DD-29.

## Options

Put to Felix as four: split on desktop (recommended), a second wide photo for desktop, a shooting rule only, a taller band. Felix: "lets try your recommendation in figma first".

## Dead end and change of mind

The first Figma frame used the full 4:5 photo (648 × 810). Felix: too much empty space to the right, because the photo is so tall. It also put the bottom of the photo and the cards under the fold at 1280 × 800. A square crop (648 × 648) shortened it by 162 px; the whole photo and the button now fit the first screen. The square is cropped from the same 4:5 photo, so there is still one Forside photo.

## Built

A wrapper (`.top`) around the hero and Månedens buket becomes a 7fr / 5fr grid from 1024 px, text centred. The photo's height is its own width (`container-type: inline-size`, `height: 100cqw`), so no `!important` is needed against the Photo component's inline 4:5. Below 1024 px the CSS is unchanged.

## Checked

- 1280: photo 644 × 644 from y 96, button bottom at 460; 1024: 546 × 546; 768 and 390 unchanged (band and 4:5).
- Screenshots with the shelf photo put into the Forside slot temporarily (row and file removed afterwards).
- e2e: 30 passed, 1 skipped, twice. One earlier run failed in the back office's sold-out test: the catalogue cache was refreshing after the test photo row, and the failed run left "Tak" sold out, which failed the next run too. Reset; not caused by the change.

## Open

- The Figma frame's card prices are still Sand; the site shows Ink (DD-68).
