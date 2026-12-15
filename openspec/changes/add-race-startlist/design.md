# Design

## Context

Next.js App Router app with `cacheComponents` and `partialPrefetching` already on. Shared sticky header lives in the root layout; `app/page.tsx` is a synchronous empty landing. Vitest (jsdom) renders that page and asserts there is no season data. Node on this machine is v26, which ships `node:sqlite`. See proposal.md for why this slice exists.

The season sheet has three tabs (Amateure, Elite-Amateure, Frauen). Race rows carry name, weekday, date, optional Meldeschluss, and up to eight rider names. Two names include an em dash and the word cancelled. Notes and Stichtag rows are not races. Some race titles and Meldeschluss cells are hyperlinks (rad-net, entry forms); this slice does not follow them.

## Goals / Non-Goals

**Goals:**

- One landing page with three calendars, and a race page for that race's names
- Domain operations (seed, list, add, remove) that match the spec scenarios, including a reload against the same database file
- Request-time reads so a local edit is not frozen into the prerendered shell

**Non-Goals:**

- Startgeld, login, hosting, Stichtage, Uhrzeit, Ausschreibung or entry-form URLs, rad-net fetch
- A new colour or type system
- Caching the season with `use cache` (the file changes on every add/remove)

## Decisions

### 1. `node:sqlite` in a server-only module

- **Choice:** `node:sqlite` `DatabaseSync`, file at `data/startlist.sqlite` (gitignored, including WAL/SHM). Override the path with `STARTLIST_DB` in tests. Open the file from a module imported only by server components and server actions.
- **Why:** The product constraint is SQLite on disk. The builtin driver avoids a native addon. Node 26 already has it.
- **Alternatives:** `better-sqlite3` (native build, same sync-prerender trap). JSON file (not the required store).

### 2. Schema and seed

- **Choice:** Tables for categories, races, and rider names. Race columns: category, sheet name (unchanged, including the cancelled suffix), weekday, date text (`29.03.`), Meldeschluss text or null, `cancelled` flag, sheet position. Rider rows: race, name, position. Participant count is `COUNT` of names, never a stored column. Seed from a checked-in TypeScript transcription of the sheet's race rows (10 / 4 / 8). Insert only when the race table is empty. Stable ids are `{category-slug}/{race-slug}` so Amateure and Frauen "Rund um Merken" do not collide. A name containing `— cancelled` sets the flag and is still the displayed name.
- **Why:** Specs require sheet order, sheet labels, blank deadlines, and the two cancelled titles. A transcription keeps tests free of an xlsx parser and of the Downloads path.
- **Alternatives:** Parse the xlsx at boot (extra dependency, hyperlinks to ignore). Store the sheet's participant column (it can drift from the names).

### 3. Add and remove

- **Choice:** Trim the submitted name. Reject empty. Reject a name already on that race (case-sensitive). Otherwise append. Remove deletes one matching name. Both return without writing when `cancelled` is set. The race page shows a "Cancelled" label and does not offer add/remove controls. Domain tests still attempt the Jonas B. add and a removal.
- **Why:** Matches "no add/remove" on a cancelled race and the fail scenario (list unchanged, cancelled is obvious). Duplicate and blank rules keep the count equal to distinct names.
- **Alternatives:** Strip the suffix out of the title and rely on colour (the scenario looks for the sheet title, and colour alone is easy to miss).

### 4. Routes under the existing layout

- **Choice:** `/` renders three sections (`#amateure`, `#elite-amateure`, `#frauen`). Header nav replaces the Home stub with links to those anchors. `/races/[category]/[race]` shows weekday, date, Meldeschluss when present, the names in order, and the count. Add is a form; each name has a remove control. Server actions perform the writes. Account placeholder stays.
- **Why:** One header, no new brand, all three calendars on the landing view as the proposal describes.
- **Alternatives:** One route per category (hides the other calendars). Client-only state (fails the reload scenario).

### 5. Request-time SQLite reads

- **Choice:** Before any read during render, `await connection()`, and wrap that subtree in `<Suspense>`. Do not mark the read `'use cache'`. Synchronous `node:sqlite` is otherwise prerendered into static HTML (Next treats it like `readFileSync`).
- **Why:** `cacheComponents` is already enabled. A build-time snapshot would keep showing six riders after Leo K. is added.
- **Alternatives:** `'use cache'` plus `updateTag` (extra invalidation for data that is only correct if read from the file). Turning `cacheComponents` off (unrelated to this slice, and the config is already paired with `partialPrefetching`).

### 6. Tests stay on Vitest

- **Choice:** Domain tests open a temp `STARTLIST_DB`, seed, and cover the spec scenarios (Merken's six names, Leo K. to 7, Jonas B. rejected, reload by reopening the file, race counts, no Stichtag rows). Presentational calendar and start-list components take props so jsdom tests can show Meldeschluss, the cancelled label, and the header without `connection()`. Update `app/shell.test.tsx`: it currently requires the empty landing and forbids "Amateure".
- **Why:** The slice is done when lint, typecheck, and tests pass. Rendering the async page inside Vitest fights the cache-components boundary.
- **Alternatives:** Playwright for the two scenarios only (no CI suite this change; still keep the Vitest scenarios).

## Risks / Trade-offs

- [Prerender embeds the seed] → `connection()` before every render read, Suspense around it, no `use cache` on the season.
- [Hidden landing stays mounted under Activity and can show a stale count until reload] → The spec's persistence check is a reload. The race page re-renders from the server action. Calendar rows do not have to show the count.
- [Existing `data/startlist.sqlite` is not re-seeded when the transcription changes] → Delete the file to seed again. Document that in the task that adds the gitignore.
- [Shell tests fail as soon as the landing lists Amateure] → Update them in the same slice, keep wordmark, sticky header, and token assertions.

## Migration Plan

First run creates `data/startlist.sqlite` and seeds it. Rollback is reverting the routes and deleting that file; the shell landing returns with the code. When this change is archived, update the `app-shell` purpose line that still calls the landing an empty surface.

## Open Questions

None.
