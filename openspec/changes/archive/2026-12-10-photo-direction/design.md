# Design: photo-direction

Process note: [docs/process/2026-12-09-photo-direction.md](../../../docs/process/2026-12-09-photo-direction.md), written during the build. It records the explore session of 8–9 Dec: the yellow test photos, the cutout decision, gradients 0/A–C rejected and D–F drawn, F chosen, and "Foto kommer" A/B/C.

## Context

See proposal.md for the why. Current state:

- **Database.** `occasion_photos` (backend/src/db/schema.ts) has `role` (`main | scale | detail`) and `sortOrder`, but no size. Only `main` is used: the back office has one photo per occasion. Its upload, `POST /vaerksted/occasions/:id/photo?alt=`, deletes the old main photo and its bytes.
- **Catalogue.** `firstMainPhotos` (catalog/queries.ts) picks the first main photo for the list. The occasion response returns all photos with their role.
- **Storefront.**
  - `heroPhoto(featured)` in `frontend/src/lib/hero.ts` returns `mainPhoto ?? NIKITA_PHOTO`.
  - The occasion page (a server component) renders `<Photo>` above `<OrderForm>`, and the selected size lives in OrderForm's client state (`tier`, default `mellem`).
  - The cart line stores `photo` from the main photo when the bouquet is added.
- **Photo component.** `photo.tsx` and its CSS: a Linen frame with a `::before` wave. The wave stops on `data-loaded`, so it never stops when there is no photo (the DD-26 trade-off).
- **Tokens** are duplicated in `ref/brand/tokens.css` and `frontend/src/styles/tokens.css`.

## Goals / Non-Goals

**Goals:**
- One data model that covers per-size photos and the hero.
- No customer-visible change on migration: today's photos keep showing as Mellem.
- The photo frame and the finished photos share one ground.

**Non-Goals:**
- Using the `scale` and `detail` roles. They stay in the enum, unused, as before.
- Galleries or several photos per size.
- Cropping tools or a focal point (rejected in DD-56).
- Automatic background removal. Cutouts are done by hand by Felix.

## Decisions

### D1. A nullable `tier` column on `occasion_photos`, plus `hero` in the role enum
A main photo has `tier` set; a hero photo has `tier` null. Two database rules enforce this:
- a check: `main` needs a tier, and `hero` must not have one;
- one unique rule over (occasion, role, tier), with empty sizes counted as equal (`NULLS NOT DISTINCT`). That gives one main photo per size and one hero per bouquet.

The migration sets `tier = 'mellem'` on each occasion's first main photo. Any further main photo becomes `detail`; the back office keeps only one, so there are none in practice.

*Changed during the build (9 Dec):* the plan was two partial unique indexes (`WHERE role = 'main'` and `WHERE role = 'hero'`). Postgres refused both. The new enum value `hero` cannot be used in the same transaction that adds it, and Drizzle runs all pending migrations in one transaction. Casting the role to text is not allowed in an index condition either. The plain unique rule needs no role value. Its side effect: at most one `scale` and one `detail` photo per bouquet. Both roles are unused, and DD-65 deferred showing several photos.

*Alternatives considered:*
- Roles `lille | mellem | stor | hero`: this mixes "what the photo is" with "which size", and breaks the existing `scale` and `detail` meaning.
- A separate `occasion_tier_photos` table: one more join for the same data.

*Principle:* P6 (the photos are the product: show the size).

### D2. Back-office upload by slot
The upload becomes `POST /vaerksted/occasions/:id/photo?slot=lille|mellem|stor|forside&alt=…`. It replaces only that slot's photo and its stored bytes. A new `DELETE /vaerksted/occasions/:id/photo/:slot` empties a slot. Alt text per slot is edited through the occasion save, as `photoAlts: { mellem: "…" }`, replacing today's single `photoAlt`.

The occasion form shows four rows in the order Mellem, Lille, Stor, Forside. Mellem comes first because it is the one that shows everywhere. Each row has the existing take-or-choose button, a preview and an alt field. An empty Lille, Stor or Forside row says *"Tom – Mellem-billedet bruges"*. This follows Polaris's media-slot pattern and needs no new interaction: each row is the current photo row, four times (*opinion* on the order).

### D3. The API exposes what each page needs
- **List entry:** `mainPhoto` becomes the Mellem photo, else the first main photo by size order (mellem, lille, stor). A new `heroPhoto` field is added.
- **Occasion response:** each photo gains `tier: "lille" | "mellem" | "stor" | null`.

The storefront picks the photo for a size with one helper, `photoFor(photos, tier)`: the size's own photo, else Mellem, else any main photo, else null.

### D4. The size choice is lifted into one client wrapper
A new client component `OccasionChoices` holds `tier` and renders the `<Photo>` and `<OrderForm>`. OrderForm takes `tier` and `onTierChange` instead of owning the state. The page stays a server component and passes the photos and stand-in in as props.

`<Photo>` gets a `key` per URL, so its "loaded" state resets on a swap and the wave runs on the ground until the new photo is in. All three are 4:5 on the same frame, so nothing moves. The add-to-cart line stores the size's photo via `photoFor`.

*Alternative considered:* a context provider, which is more code for one parent and two children.

### D5. `--photo-ground` holds the gradient itself
`--photo-ground: linear-gradient(180deg, #e3d3bd, #cbb597)` is used as `background` on `.frame`. It is one role token, not a palette colour, so the 60/30/10 split and the palette stay unchanged. This is the answer given to Felix on 9 Dec: evidence grade C, *opinion*.

`contrast.mjs` also checks text against the gradient's top colour, #E3D3BD:
- Ink "Foto kommer": about 9.7:1;
- the Sand icon: about 3.8:1, which meets the 3:1 rule for interface parts.

*Changed during the build (9 Dec):* the contrast table now checks the top, middle and bottom of the ground. Ink passes everywhere (7.2:1 at the bottom). Sand passes at the top (3.8:1) and in the middle (3.3:1) but not at the bottom (#CBB597, 2.8:1). So the icon must stay centred, never near the bottom edge; the CSS centres it, and the table records the rule.

*Alternatives considered:*
- A flat #E3D3BD frame: it would not match the gradient baked into the photos.
- Two tokens for the stops: two names for one role.

### D6. "Foto kommer" B, and a wave only while loading
- **No photo:** `<Photo>` renders a still placeholder: the Phosphor Light `flower-tulip` in Sand, `aria-hidden`, above the text "Foto kommer" in Ink at `--text-sm`, on the ground.
- **The wave** moves from `.frame::before` to a `[data-loading]` state. It is set only when there is a photo that has not loaded, so a frame with no photo never animates.
- **Reduced motion** keeps the existing global rule.

*Changed during the build (9 Dec):*
- The state is one attribute, `data-state="none|loading|loaded"`, worked out by a pure function (`src/lib/photo-state.ts`) so it can be unit tested; the frontend has no component tests.
- The occasion page's skeleton (shown while the page itself loads) has no photo yet, but is loading. `<Photo pending>` runs the wave there without "Foto kommer".
- A photo that fails to load also stops the wave, or it would run forever like the old bug.
- No `key` on `<Photo>`: the state compares the shown URL with the last loaded URL, so a swap starts the wave by itself.
- **The icon** comes from the Phosphor set the project already uses (DD-07).

### D7. Hero source order
`heroPhoto(featured)` returns `featured?.heroPhoto ?? featured?.mainPhoto ?? NIKITA_PHOTO`. The hero keeps its centred cover crop (DD-56). The 1280 px desktop band is checked with the real shelf photo (task 6.3). If the crop cuts the bouquet, that is raised with Felix, not fixed on Claude's own initiative.

## Risks / Trade-offs

- **Conflicts with unmerged branches.** storefront-polish (DD-59 to DD-65) and security-headers (DD-66) touch the front page, the occasion page and the decision log. → Update this branch from `DevEnv` after they merge, before task 2. The new decision gets DD-67, so the numbers don't collide.
- **More for Nikita to keep up.** Four slots instead of one. → Only Mellem is needed; everything else falls back to it. Felix makes the cutouts as a service.
- **Three photos per occasion at 1600×2000.** Uploads are shrunk on the phone to at most 1 MB. Only the selected size's photo loads (the others load on selection), so page weight stays the same as today.
- **A swap shows the wave briefly** on a slow connection. → This is the honest loading signal DD-26 intended. The layout does not move.
- **Gradient F is an *opinion*.** It was chosen from three drawn options, not tested. → The usability test asks whether the photos read as one collection.

## Migration Plan

1. A Drizzle migration:
   - add `hero` to `photo_role`;
   - add the nullable `tier` column;
   - backfill `tier = 'mellem'` where `role = 'main'`;
   - add the checks and unique indexes.

   It is tested on `florist_test`, and the seed is updated so placeholder photos get a size.
2. Deploy the backend before the frontend. The old frontend ignores the new fields, and `mainPhoto` keeps its meaning, now the Mellem photo.
3. Rollback: Drizzle has no down migrations. Instead, redeploy the previous frontend, which reads only `mainPhoto` and stays correct. If the backend must go back too, a follow-up migration drops the column and indexes. Postgres cannot drop enum values, but an unused `hero` value is harmless.
