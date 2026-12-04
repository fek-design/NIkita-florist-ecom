# CI: the frontend build without a backend

**Date:** 4 Dec 2026 · **Kind:** fix (no OpenSpec change) · **Branch:** `feature/owner-back-office`, so the open pull request into `DevEnv` turns green

## Goal

The pull request's CI job failed at `npm run build`: the frontend could not prerender `/_not-found` because `BACKEND_URL` is not set in CI.

## What was wrong

CI builds the frontend with no backend running and no `BACKEND_URL`; that was always the intent. The loaders for the catalogue, the delivery rules and the shop's details were written to fall back when the backend is missing: the cached part (`"use cache"`) throws, the caller catches and returns an empty list or the fallback details, and the failure is never cached.

That does not hold in Next 16 with Cache Components: an error thrown inside a `"use cache"` function while pages are prerendered fails the build, even when the caller catches it. Reproduced locally both ways: with `BACKEND_URL` empty (the env check throws) and with it pointing at a port where nothing listens (the fetch throws). Both stopped on `/_not-found`, whose shop header and footer load the occasions and the shop's details. The Next docs in `node_modules/next/dist/docs/` do not describe this case.

## Options

- **Set `BACKEND_URL` in CI.** It would need a backend running during the build (Postgres, migrations, seed, start it), so CI checks something it does not need to; or a dummy address, which fails the same way as no backend. Rejected.
- **Catch inside the cached part and return the fallback.** Caches the failure: the shop would show an empty catalogue for minutes after a hiccup, the exact thing the loaders were written to avoid. Rejected.
- **Do not enter the cached part when there is no backend address at all.** Chosen. `hasBackend()` in `frontend/src/lib/backend.ts`; `getOccasions`, `getFeatured`, `getDeliveryRules` and `getShop` return their fallbacks before calling the cached function. A missing address happens only in CI's build: the server refuses to start without it.

What stays as it was: a Vercel build whose backend is unreachable still fails. That is right; a deploy should not go out with an empty catalogue baked into its pages.

## Checked

- `BACKEND_URL= next build` (as CI): passes, `/` and `/_not-found` prerendered.
- `next build` with the local backend and database running: passes.
- With the backend running but the database down, and with no backend at all: fails, as intended.
- Frontend lint, typecheck and 29 tests; backend 243 tests.

## Open

- CI has probably been red on every push since the loaders were cached (late November) without anyone noticing, as pull requests were not opened until now. Worth turning on GitHub's email for failed workflow runs (Settings → Notifications → Actions) so a red build is seen the day it happens.

## Second failure: the backend on Vercel (same day)

After the push, the backend's Vercel build stopped at `src/print/slip-image.ts`: `import satori from "satori"` was "not callable" (TS2349, the default import typed as the whole module). It could not be reproduced: the local build, the build with every module setting (CommonJS, Node16, NodeNext), a clean Linux container with `npm ci`, and the backend folder installed alone without the lockfile all passed, with the same TypeScript (5.9.3) and satori (0.63.2). The likely cause is Vercel's own function step type-checking the entry with its own settings after our build; it could not be confirmed without the Vercel logs in full. Rather than guess at Vercel's settings, the import no longer depends on them: a namespace import (valid in every mode) and the render function picked at run time, as `default` or `default.default`. Checked: typecheck in four module settings, the printing and job tests (they render real PNGs), the full suites. Open: watch the next Vercel build; if it fails again, the full build log decides.

## Third failure: the frontend on Vercel (same day)

With the full log it was not the backend: the frontend's `next build` type-checks every TypeScript file in `frontend/`, the end-to-end tests included, and `e2e/back-office.spec.ts` imports `postgres` to write its test session. `postgres` was only a backend dependency; locally npm hoists it to the root, so it resolved, but Vercel installs only the frontend workspace's own packages. Reproduced in a Linux container with `npm ci --workspace frontend`: the same TS2307, and with `postgres` declared as a frontend dev dependency (the backend's range, so one shared 3.4.9 and no change to the backend) the type check passes. A first attempt with `npm install` bumped the shared copy to 3.4.10, a production change for the backend; the lockfile was put back and the range pinned. Lesson: a workspace must declare every package its own files import, even when hoisting hides the gap locally. The earlier satori change stays (harmless), but the frontend log suggests the satori error came from a different deploy than first thought; to confirm with the backend's own log.
