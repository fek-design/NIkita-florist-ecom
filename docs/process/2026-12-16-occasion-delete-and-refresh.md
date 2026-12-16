# Occasions: the list now updates after a save, and a duplicate can be deleted

**Date:** 16 Dec 2026 · **Kind:** fix · **Branch:** `fix/occasion-delete-and-refresh` · **Decision:** [DD-76](../design-decisions.md)

## Goal

Felix, 16 Dec: after creating an occasion, the overview did not show it when he went back, so he had to reload. He then had a duplicate and could not delete it.

## Inputs

- `occasion-list.tsx`, `occasion-form.tsx`, `backend/src/admin/occasions.ts`.
- The Next.js 16 guide that ships in `node_modules/next/dist/docs/` ("migrating to Cache Components", "UI state preservation"; glossary, "Client Cache").

## What was wrong

1. **The list kept its old rows.** With Cache Components, Next.js 16 keeps a page alive (hidden) when you leave it, and its React state survives. The list copied the server's rows into `useState` once, so a fresh list from the server never replaced them. The form's `revalidatePath` runs in a Route Handler, which clears the server's cache but not the browser's copy.
2. **There was no delete.** The back office had routes to create, edit, hide and mark sold out, but none to delete.

## What was done

- The list replaces its state when the server sends a new list (React's "adjust state when a prop changes" pattern), and the form calls `router.refresh()` after creating and after deleting. On delete it navigates first and refreshes after; the other way round refreshed the page being left, and the list stayed stale (found by the e2e test).
- `DELETE /vaerksted/occasions/:id`: deletes the occasion with its sizes, photo rows and stored photo bytes, in one transaction. It returns 409 if the occasion has been ordered (order lines point to it with `on delete restrict`), and 404 if it does not exist. If it was the front page's choice, the front page falls back to the first occasion (`on delete set null`). A cart in someone's browser that still holds it is refused at checkout, as for a hidden occasion.
- "Slet anledning" on the occasion page, confirmed first (DD-76, look proposed).

## How it was checked

- Backend: three new route tests (deletes with photos and bytes and clears the front-page choice; refuses an ordered one and keeps it; needs a session). The guard-coverage test finds the new route and passes. All 281 backend tests pass.
- e2e on the phone viewport: create, then the browser's back button, then the page's own back link, then delete; the list must follow each step. **The test fails on the old list code** at the step Felix hit (the back button after saving), and passes with the fix.
- Typecheck, lint, format check and the 72 frontend unit tests pass.

## Dead ends

- The first e2e run looked for the price fields by label; they are named through `aria-labelledby` ("Lille kr."), which `getByRole` finds and `getByLabel` did not.
- Refresh before navigate on delete: the database row was gone, but the list still showed it.
- My first history steps in the test (back, back, forward) ended on the edit page, not the list.
- The failed runs left three hidden test occasions in the local database; they were deleted by hand.

## Open questions

- Felix: the look and place of "Slet anledning" (DD-76 is a proposal).
- Other back-office forms also copy server data into state once (settings, shop details, till). They only show what they saved themselves, so no stale data was seen, but the same pattern may need the same fix.
