# Brand adherence: audit, fixes and brand guide 1.1

**Date:** 9 Dec 2026 · **Kind:** fix and docs (no OpenSpec change) · **Branch:** `fix/brand-adherence` · **Decision:** [DD-68](../design-decisions.md)

## Goal

Felix asked whether the website follows the brand and design guide throughout, or whether decisions have made it differ. After the report he said: "go ahead with the fixes and update the guide, prices ink".

## Inputs

- `ref/brand/brand-guide.md` 1.0 (17 Nov), `tokens.css`, `contrast.md`.
- The decision log, to tell a decided difference from drift.
- The frontend CSS, and the running site.

## How it was checked

1. **Static:** grep over all CSS for colours outside the tokens, font sizes, families, weights and line heights not from the tokens, focus styles not using `--focus-ring`, Linen backgrounds and the text colour on them; the backend emails for colours outside the palette; the Danish copy for exclamation marks.
2. **In the browser (Playwright):** on ten storefront pages at 390 and 1280 px, with a bouquet in the cart so the cart and checkout render: for every visible text, its size, font, colour and effective background, the contrast ratio, Sand-on-Linen and Ink-on-Sand, headings outside Ancizar, and 14 px text inside links and buttons. The back office was checked in CSS only (it needs the owner's login).
3. Each finding was looked up in the decision log: decided (the guide is out of date), not decided (drift), or contradicting the log.

**A dead end in the check itself:** the first run flagged every heading as "not Ancizar", because next/font renames the family (`ancizarSerif`). The real findings were the three headings in Inter.

## Findings and what was done

- **Drift, fixed:** see DD-68. The one that mattered most: the "Ret" link in checkout was Sand on Linen at 3.8:1, because a page-wide link rule (`.page a:not([class])`) outranked the box's Ink rule. The first fix tied on specificity and still lost; the second raised it.
- **Decided, so the guide changed (1.1):** Ink buttons (DD-24), cards without border (Felix's frames), Ancizar Bold (Felix's frames), no 40 px front-page heading (DD-38), panels without an edge.
- **Contradicting the log:** card prices were Sand, DD-24 said Ink. Felix: Ink.
- **Left alone, with reason:** the menu's section label has `line-height: 32px`, a row height rather than text spacing; the cart badge's 14 px sits inside the basket link, but the link's target is the basket, not the number; prices and dates at 14 px inside the size and day choices are meta under a 16 px label.

## Options considered

- Bring the site back to guide 1.0 instead of updating the guide. Rejected: those differences are Felix's later decisions.
- For the panel edge rule: add a Sand border to every Linen panel, or limit the rule to Linen elements you act on. Chose the latter: it matches every panel built so far, and WCAG 1.4.11 asks for an edge only where it is needed to identify a control (*opinion* on the reading; Felix can reverse it).
- Totals at 18 px: up to the lead role (20) or down to body (16). Lead: the total is the line people look for (*opinion*).

## Checked

- The audit re-run: no contrast failures, no sizes off the scale, the only heading outside Ancizar is the front page's h1 (DD-38).
- Screenshots of cart and checkout at 390 px looked at.
- Unit tests 50 passed; e2e 29 passed, 1 skipped (back-office sign-in, no owner login).

## Open

- The front page's section headings are 20 px on the phone (lead size), not the 24 px section role. They follow Felix's V0.4 frame, so not changed: Felix decides.
- The brand board (`brand-board.html`) still shows 1.0.
- The back office's look was checked in CSS only.
