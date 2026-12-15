# Design

## Context

Club races already live in `races` and `riders`, seeded only when `races` is empty (`lib/db.ts`). `listCalendars()` joins those tables and is what the landing renders. Reads go through `await connection()` inside `<Suspense>` because `cacheComponents` is on. Presentational components take props; Vitest does not render the async page. See proposal.md for why this slice exists, and `specs/official-race-list/spec.md` for the scenarios.

## Goals / Non-Goals

**Goals:**

- A second table and a `/official` view so an import cannot satisfy or disturb the empty-races seed
- A parser and a replace-all write that the spec scenarios can run against a saved HTML table
- The same request-time read path as the calendars

**Non-Goals:**

- A fourth primary-nav link (the header stays Amateure, Elite-Amateure, Frauen)
- Add or remove on an imported race
- A new HTML-parser dependency
- Fetching rad-net.de from Vitest

## Decisions

### 1. Separate `official_races` table

- **Choice:** `CREATE TABLE IF NOT EXISTS official_races (id, slug, name, weekday, date_label, meldeschluss, position)`. No `category_id`, no `cancelled`, no rider rows. Create it from `getDb()` next to the existing tables. Do not insert these rows into `races`.
- **Why:** `seedIfEmpty` treats any `races` row as “already seeded”. A fake category would show up in `listCalendars()` and break the seeded inventory.
- **Alternatives:** A category id `official` in `categories` (the landing would grow a fourth calendar). Store the import as JSON beside SQLite (the product store is the database file).

### 2. Parse a saved table, fetch only when asked

- **Choice:** Check in an HTML fixture with the rows the spec names: the Nienhagen cross (`Sa, 19.12.2026 bis Sa, 19.12.2026`, Meldeschluss `14.12.2026`, Ausgeschrieben), Büttgen (`Sa, 19.12.2026 bis So, 20.12.2026`, Meldeschluss `05.12.2026`), and the Cottbus MTB (empty Meldeschluss, Vorläufiger Termin). A second fixture omits the cross. Parse `<tr>` cells in order: Datum, title, then skip Ort, Disziplin, and LV, then Meldeschluss and Status. Ignore the detail cell. Map `Mo Di Mi Do Fr Sa So` to Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag, Sonntag. The date label is the Datum with the leading weekday token removed and a later `bis <weekday>,` reduced to `bis`. Meldeschluss is the cell text when it is a `DD.MM.YYYY` date, otherwise null. Status is not stored. The server action fetches `https://www.rad-net.de/rad-net-ausschreibungen.htm` only for that action. Tests call the parser and the replace function with fixture HTML.
- **Why:** The live list changes. The spec’s sample rows have to stay testable, and the spec forbids the tests from calling rad-net.de.
- **Alternatives:** Cheerio or linkedom (new dependency for one table). Hit the live URL in Vitest (fails offline and goes stale).

### 3. Replace the official list, or write nothing

- **Choice:** On a parsed table with at least one row, delete `official_races` and insert the new rows in order inside one transaction. Ids are `official/<slug>`, and a repeated slug in that import gets `official/<slug>-<position>`. On fetch failure, non-HTML, or zero parsed rows, roll nothing back because nothing was deleted, and return a failure the page shows as “Import failed”.
- **Why:** A repeat import must match the current table, including removals. A layout change that parses zero rows must not wipe a good list. Club tables are never in the statement.
- **Alternatives:** Upsert by title (a dropped announcement would stay). Treat an empty parse as a successful clear (a bad page erases the list).

### 4. Routes under the existing layout

- **Choice:** The landing main gets a link “Official races” to `/official`. That page lists titles in position order with weekday, date, and Meldeschluss only when present, each title linking to `/official/[slug]`. The detail page shows those fields, participant count 0, and no add or remove control. Both pages use the root layout, `connection()`, and `<Suspense>`. The import control is a server action on `/official`. Primary nav is unchanged.
- **Why:** The spec asks for a separate view and for opening an imported race. Putting the link in the header would add a fourth primary link the shell tests do not expect.
- **Alternatives:** Render the official list under the three calendars on `/` (the spec says it is not one of those sections, and a long national list would bury the club season). Reuse `/races/[category]/[race]` (that view offers add and remove).

### 5. Tests

- **Choice:** Domain tests on a temp `STARTLIST_DB` cover the fixture import, weekday and date labels, a missing Meldeschluss, order, a second import that drops the cross, a failed import that keeps Büttgen, Merken’s six names and Rheinbach’s cancelled flag after import, and a new process reopening the file. Component tests take props: the landing link, the official list, a deadline that is not an anchor, no “Cancelled” label, and a detail view with count 0 and no add or remove. Do not change the primary-nav assertions in `app/shell.test.tsx`.
- **Why:** The official-list spec requires these scenarios under Vitest. Props avoid rendering the async server page in jsdom.
- **Alternatives:** One browser pass against the live site (out of the test script, and the spec forbids that call).

## Risks / Trade-offs

- [rad-net changes the table markup and the parser returns no rows] → Treat zero rows as “Import failed” and keep the stored list. The fixture, not the live page, is what Vitest asserts.
- [A fetched page is large] → Parse on the server inside the action. Do not store the HTML.
- [Same title twice in one table] → Suffix the id with position so the second row still inserts. The list shows both, in order.
- [An existing `data/startlist.sqlite` has no `official_races`] → `CREATE TABLE IF NOT EXISTS` on the next open. Club rows are not rewritten.

## Migration Plan

1. Open the app. The new table appears beside the existing club rows.
2. Import once from `/official`. The three calendars stay the seeded season.
3. Rollback is removing `/official` and dropping `official_races`. The club tables do not need a restore.

## Open Questions

None.
