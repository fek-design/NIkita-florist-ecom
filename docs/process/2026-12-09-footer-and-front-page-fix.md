# Footer back to DD-36, one size in "Besøg Nikita", no line under the shop sentence

**Date:** 9 Dec 2026 · **Kind:** fix (no OpenSpec change) · **Branch:** `fix/footer-and-front-page` · **Decision:** DD-60 reversed (see [the log](../design-decisions.md))

## Goal

Felix looked at the live front page after pushing and raised three things: the text in "Besøg Nikita" was in two sizes, the footer looked unstructured, and the shop sentence under "Månedens buket" had a line under it that is not needed. For the footer he sent a screenshot of the earlier version and said to go back to it, changing only the size of the logo so it fills its space.

## Inputs

- Felix's screenshot of the footer as it was before 6 Dec (commit `df2bfb62^`, DD-36).
- The brand scale (`ref/brand/brand-guide.md`): body text is one role, one size.
- The current CSS of the front page and footer.

## What was wrong, and why

- **Two sizes.** Both paragraphs in "Besøg Nikita" are body text. From 600 px the first steps up to 16 px (`.visitText`, since DD-31/32). When V0.4 (6522db51, 6 Dec) moved the second paragraph out of that block so it could run under the photo, it kept its phone size, 14 px, and nobody gave it the step-up. The rule "one type scale, roles not sizes" was broken by a refactor, not by a choice.
- **The footer.** DD-60 (6 Dec) put CVR, links and payment in a full-width row under one line and sized the logo to the Kontakt block. Felix reversed it.
- **The line** under the h1 was a Linen border in `.intro` from V0.4.

## Options

- Footer logo: keep 200 px (the screenshot as it was), or let it fill the space. Felix asked for the second. Filling the width of the old 200 px column changes nothing, so "fill" means as tall as the information beside it: heading, the four rows, CVR and the links. The column then follows the logo.
- At narrow screens a 338 px tall logo would be 387 px wide and squeeze the email address onto two lines. DD-60 already found the cap for that: 36 % of the screen width. Kept.

## Decisions

- Footer files restored exactly to `df2bfb62^`; only the logo rule (and the image's `sizes`) changed. Felix's call.
- The second paragraph follows the first: 16 px from 600 px, 14 px on the phone as before (brand scale, body role).
- The line under the shop sentence removed, with its padding. Felix's call.

## Checked

- Footer measured at 600, 768, 1024 and 1280 px: at 1280 the logo is 338 px tall, the same as the right column; below about 1070 px the 36 % cap applies (600 px: 216 px wide, email on one line). Screenshots in `docs/design/implemented/2026-12-09-footer-*.png`.
- "Besøg Nikita" at 390 and 1208 px: both paragraphs 14 px and 16 px respectively; the h1 has no border.
- Lint, typecheck, e2e home, storefront and legal: 16 passed.

## Open

- Between about 600 and 1070 px the logo is capped, so it is shorter than the right column there. If that leaves too much space under it on a tablet, it is a size adjustment for Felix to judge.
