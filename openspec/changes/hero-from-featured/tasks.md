# Tasks

## 1. Hero from the featured bouquet

- [ ] 1.1 Front page hero uses the featured bouquet's `mainPhoto`, else the Nikita photo; verify in the dev server: with a featured bouquet that has a photo the hero shows it; with Skift to another bouquet the hero follows; with no photo it shows Nikita
- [ ] 1.2 Unit-test the choice of hero photo (featured with photo, featured without photo, no featured) in a small pure helper; `npm test -w frontend` passes

## 2. Stock stand-ins never in production

- [ ] 2.1 `stand-ins.ts` returns no stock stand-in when `NEXT_PUBLIC_VERCEL_ENV` is `production` (confirm Vercel sets it on both projects' builds); callers fall back to the Linen "Foto kommer" area; unit test for both environments
- [ ] 2.2 Remove `hero.jpg` and its export once nothing imports it; `npm run typecheck` and `npm run build` pass

## 3. Checks and docs

- [ ] 3.1 `npm run lint`, `npm run typecheck`, `npm test`, `npm run format:check` and the Playwright front-page tests pass
- [ ] 3.2 Screenshots at 390 px of the hero with a bouquet photo and with the Nikita fallback in `docs/design/implemented/`
- [ ] 3.3 Decision-log entry (hero follows Månedens buket; fallback b; stand-ins off production), `docs/design/stand-ins.md` updated, process note `docs/process/2026-12-04-hero-from-featured.md` linked from design.md

## Workflow follow-up

- Felix pushes `feature/hero-from-featured` and merges into `DevEnv` once CI is green; check the production front page shows the Nikita photo.
- Archive the change after the merge.
