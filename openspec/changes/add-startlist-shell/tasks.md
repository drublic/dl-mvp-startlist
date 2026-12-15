# Tasks

## 1. App scaffold

- [ ] 1.1 Scaffold Next.js App Router + TypeScript `strict` in the repo root (preserve existing `public/dsd-logo.png` and `openspec/`) and verify `npm run dev` serves a page
- [ ] 1.2 Add Vitest, wire the `test` script to it, add `lint` and `typecheck` scripts, and verify `npm test` runs

## 2. Club chrome and empty landing

- [ ] 2.1 Add global CSS variables for accent `#ff4801`, ink `#1c1a14`, links `#2c5e7a`, cream `#f5f1e8`, load Bricolage Grotesque (headings) and Lato (body), and verify the landing view uses those tokens
- [ ] 2.2 Implement shared root layout sticky header with DSD wordmark (`/dsd-logo.png`), primary nav stubs, and account placeholder; verify header regions render and stay sticky while content scrolls
- [ ] 2.3 Implement landing empty state (title and/or short copy only — no calendars/races/riders) and verify the page shows empty copy without season data UI
- [ ] 2.4 Add Vitest tests covering header regions (wordmark, nav stub, account placeholder) and empty landing (no race/calendar UI); verify `npm test` passes

## 3. Slice gate

- [ ] 3.1 Run `npm run lint`, `npm run typecheck`, and `npm test` together and verify all three pass with the shell app runnable via `npm run dev`
