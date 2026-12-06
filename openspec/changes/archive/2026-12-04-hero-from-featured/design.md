# Design: hero-from-featured

Process note: [2026-12-04-hero-from-featured.md](../../../../docs/process/2026-12-04-hero-from-featured.md)

## Context

The front page renders `HERO_STAND_IN` as a fixed 6:5 photo (`page.tsx`); the featured bouquet is already resolved on the same page by `getFeatured()` (her choice, else the first visible occasion, DD-04), and each occasion carries `mainPhoto` (`{url, alt}` or null). The `Photo` component already fills its frame with `object-fit: cover`, and from tablet width up the hero band is lower (DD-31), so cropping is already how the hero behaves. Stand-ins are chosen in `lib/stand-ins.ts` and used by four callers whenever an occasion has no photo. A back-office save already clears the catalogue cache (`cacheTag("catalogue")`), so a change of featured bouquet or photo reaches the front page without new invalidation.

## Goals / Non-Goals

**Goals:** the hero follows her choice with no new screen; no stock stand-in can render in production; previews and local runs keep their stand-ins for testing.

**Non-Goals:** a separate hero photo or a crop tool in the back office (a second thing to keep up to date; Felix chose "related to the suggested bouquet"); focal-point control; changing the hero's size (DD-31).

## Decisions

1. **The hero reuses the featured bouquet's main photo**, not a photo of its own. *Why:* one choice for her (Skift) drives both the hero and "Månedens buket" below it, so they can never disagree; nothing new to learn (DD-23, hers to change; DD-52). *Rejected:* a separate "Forsidefoto" upload (one more thing to maintain, and the two could show different bouquets).
2. **Automatic crop = the existing `object-fit: cover`, centred.** *Why:* bouquet photos are 4:5 portrait and the hero is 6:5 (lower on wider screens); covering from the centre keeps the bouquet, which is normally centred in a product photo. *Rejected:* letterboxing (bars around the photo); a focal-point setting (a tool she would have to learn; revisit only if a usability test shows bad crops).
3. **Fallback is the Nikita photo** (Felix, 4 Dec, option b). It is the one image cleared for launch; it also appears under "Besøg Nikita", which Felix accepted. *Rejected:* no hero (a); a brand panel (c).
4. **Stand-ins are decided in one place by environment.** `stand-ins.ts` returns a stand-in only when the build is not a Vercel production deployment (`NEXT_PUBLIC_VERCEL_ENV !== "production"`; Vercel sets it for Next.js projects, and the `NEXT_PUBLIC_` form is needed because the cart and the order form run in the browser), otherwise null, so every caller falls back to the Linen "Foto kommer" area the spec already requires. *Why:* one guard instead of four, and previews keep realistic pictures for usability tests. *Rejected:* removing stand-ins everywhere now (previews and tests would turn into Linen boxes until 8 Dec); a new environment variable (one more row in the hand-over sheet for what Vercel already tells us). The Nikita photo is not a stock stand-in and is always allowed.
5. **`hero.jpg` is deleted** once nothing imports it, and `stand-ins.ts`'s `jul-og-advent` case moves to an ordinary bouquet stand-in.

## Risks / Trade-offs

- [A centred crop cuts a bouquet that sits off-centre] → she sees the front page after Skift; the usability test watches for it; a focal point can be added later.
- [`NEXT_PUBLIC_VERCEL_ENV` is only set on Vercel, and inlined at build time] → locally and in CI it is unset, which correctly means "not production". A future host other than Vercel would show no stand-ins at all, which is the safe side. Task 2.1 checks the value on a preview and the production build before relying on it.
- [The Nikita photo appears twice on the front page while no bouquet has a photo] → accepted by Felix; it lasts only until her photos are in (8 Dec).

## Migration Plan

Frontend-only deploy. On production today (empty catalogue) the hero switches from the stock photo to the Nikita photo on the next deploy. Rollback: revert the commit.
