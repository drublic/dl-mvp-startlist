# Design

## Context

Next.js App Router app with `cacheComponents` and `partialPrefetching` already on. Shared sticky header lives in the root layout; `app/page.tsx` is a synchronous empty landing. Vitest (jsdom) renders that page and asserts there is no season data. Node on this machine is v26, which ships `node:sqlite`. `@types/node` is still `^20`, which does not declare that module. See proposal.md for why this slice exists.

The canonical seed is the ordered inventory in `specs/category-calendar/spec.md`. The workbook is not in the repo. Race rows carry name, weekday, date, optional Meldeschluss, and rider names. Two titles are cancelled. The same title appears under more than one category and is a different race in each. Notes, Stichtag rows, Uhrzeit, and hyperlinks are not part of the seed.

## Goals / Non-Goals

**Goals:**

- One landing page with three calendars, each row opening that category’s race page
- Domain operations (seed, list, add, remove) that match the spec scenarios, including a new process opening the same SQLite file
- Request-time reads so a local edit is not frozen into the prerendered shell

**Non-Goals:**

- Startgeld, login, hosting, Stichtage, Uhrzeit, Ausschreibung or entry-form URLs, rad-net fetch
- A new colour or type system
- Caching the season with `use cache` (the file changes on every add/remove)

## Decisions

### 1. `node:sqlite` in a server-only module

- **Choice:** `node:sqlite` `DatabaseSync`, file at `data/startlist.sqlite` (gitignored, including WAL/SHM). Override the path with `STARTLIST_DB` in tests. Open the file from a module imported only by server components and server actions. Raise `@types/node` from `^20` to a 22.x or later release that declares `node:sqlite` (match the Node 26 runtime when a current types package allows it).
- **Why:** The product constraint is SQLite on disk. The builtin driver avoids a native addon. Node 26 already has the runtime; the current typings do not, so `tsc --strict` cannot see the import.
- **Alternatives:** `better-sqlite3` (native build, same sync-prerender trap). JSON file (not the required store). Leaving `@types/node` at 20 (typecheck fails).

### 2. Schema and seed

- **Choice:** Tables for categories, races, and rider names. Race columns: category, sheet name (unchanged, including the cancelled suffix), weekday, date text (`29.03.`), Meldeschluss text or null, `cancelled` flag, sheet position. Rider rows: race, name, position. Participant count is `COUNT` of names, never a stored column. Seed by transcribing the category-calendar inventory into a checked-in TypeScript module. Insert only when the race table is empty. Stable ids are `{category-slug}/{race-slug}` so Amateure and Elite-Amateure "Rund um Merken" do not collide, and neither collides with Frauen "Rund um Merken (Frauen)". A name containing `— cancelled` sets the flag and is still the displayed name.
- **Why:** The spec inventory is the source a contributor can implement and test. The workbook is not in the repo.
- **Alternatives:** Parse an xlsx at boot (file is not in the repo; hyperlinks would have to be ignored). Store the sheet's participant column (it can drift from the names). Key races by title alone (Elite Merken would change when Amateure Merken changes).

### 3. Add and remove

- **Choice:** Trim leading and trailing whitespace. Reject an empty result. Reject a name that matches an existing name on that same race after trim, compared case-sensitively (`  Jonas B.  ` is a duplicate; `jonas b.` is added). Otherwise append. Remove deletes one matching name. Removing a name that is not on the list does not write. Both return without writing when `cancelled` is set, even if the list already contains the name. The race page shows a "Cancelled" label and does not render add or remove controls. Domain tests still invoke add on seeded Rheinbach, and invoke remove on a fixture cancelled race that already lists Jonas B.
- **Why:** The UI matches "no add/remove" on a cancelled race. The fixture removal fails if the guard is missing, which an empty seeded list would not. Trim and case rules are the spec, not an unstated design choice.
- **Alternatives:** Hide the cancelled state in colour only. Treat any remove on an empty list as proof of the guard. Case-fold names (the spec keeps `jonas b.` as a second entry).

### 4. Routes under the existing layout

- **Choice:** `/` renders three sections (`amateure`, `elite-amateure`, `frauen`). Header nav uses `/#amateure`, `/#elite-amateure`, and `/#frauen` so the same links reach the landing view from `/races/...`. Each race name links to `/races/[category]/[race]`. That page shows weekday, date, Meldeschluss when present, the names in order, and the count. A race that is still on has an add form and a remove control per name. Server actions perform the writes. Account placeholder stays.
- **Why:** Bare `#frauen` on a race page never leaves `/races/...`. A row that is not a link leaves the start list reachable only by URL.
- **Alternatives:** One route per category (hides the other calendars; the spec keeps all three on the landing view). Client-only state (fails the new-process scenario).

### 5. Request-time SQLite reads

- **Choice:** Before any read during render, `await connection()`, and wrap that subtree in `<Suspense>`. Do not mark the read `'use cache'`. Synchronous `node:sqlite` is otherwise prerendered into static HTML (Next treats it like `readFileSync`).
- **Why:** `cacheComponents` is already enabled. A build-time snapshot would keep showing six riders after Leo K. is added.
- **Alternatives:** `'use cache'` plus `updateTag` (extra invalidation for data that is only correct if read from the file). Turning `cacheComponents` off (unrelated to this slice, and the config is already paired with `partialPrefetching`).

### 6. Tests stay on Vitest

- **Choice:** Domain tests open a temp `STARTLIST_DB`, seed, and cover the spec scenarios: the full inventory, Merken's six names, Leo K. to 7, trimmed and case-sensitive duplicates, remove of Max H. and of an absent Leo K., Jonas B. rejected on Rheinbach, remove of Jonas B. kept on a cancelled fixture, Elite Merken unchanged after the Amateure add, and a new process reopening the file (Leo K. present, Max H. gone, Rheinbach still cancelled). Presentational calendar and start-list components take props so jsdom tests can show Meldeschluss, the row link, the cancelled label, the missing controls, and the header `href`s without `connection()`. Update `app/shell.test.tsx`: it currently requires the empty landing and forbids "Amateure".
- **Why:** The category-calendar and start-list specs require these scenarios to run under Vitest. Rendering the async page inside Vitest fights the cache-components boundary.
- **Alternatives:** Playwright for the two original scenarios only (no CI suite this change; still keep the Vitest scenarios).

## Risks / Trade-offs

- [Prerender embeds the seed] → `connection()` before every render read, Suspense around it, no `use cache` on the season.
- [Hidden landing stays mounted under Activity and can show a stale count until a full load] → The spec's persistence check is a new process opening the same file. The race page re-renders from the server action. Calendar rows do not have to show the count.
- [Existing `data/startlist.sqlite` is not re-seeded when the transcription changes] → Delete the file to seed again. Document that in the task that adds the gitignore.
- [Shell tests fail as soon as the landing lists Amateure] → Update them in the same slice, keep wordmark, sticky header, and token assertions.
- [`@types/node` 22+ may pull newer DOM or Node typings] → Bump only that package, then run `npm run typecheck`.

## Migration Plan

First run creates `data/startlist.sqlite` and seeds it from the category-calendar inventory. Rollback is reverting the routes and deleting that file; the shell landing returns with the code. When this change is archived, set the `app-shell` purpose to: "Defines Startlist’s shared club chrome so every page sits under one sticky header with the DSD look." A Purpose section on the delta is ignored for an existing capability, so that edit belongs on `openspec/specs/app-shell/spec.md` at archive time.

## Open Questions

None. Cancelled controls, name matching, and nav targets are specified above and in the spec deltas.
