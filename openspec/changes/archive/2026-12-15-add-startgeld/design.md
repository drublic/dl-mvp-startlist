# Design

## Context

Season data lives in `data/startlist.sqlite` via `node:sqlite` (`lib/db.ts`). Races and rider names are already there. `lib/season.ts` refuses add and remove when `races.cancelled` is set. The race page is a server component that renders the presentational `RaceView` and posts add/remove through `app/race-actions.ts`. See proposal.md for why this slice exists.

`add-club-login` is planned and not applied. It adds the rider session Leo K., the admin session Club admin, and an empty `/reimbursement` page. This change starts after that session and route exist. It does not add a second login.

The season sheet has no fee column. 15,00 € is the sample the rider types.

## Goals / Non-Goals

**Goals:**

- One requests table in the existing SQLite file, created on open for databases that do not have it yet
- Request, list, and close go through season functions that read the session's display name and role, not a name from the form
- The rider's own list and the admin overview are two routes
- Vitest covers the spec scenarios, including a second process on the same file

**Non-Goals:**

- A fee column on `races`, payout, or reopen
- Changing add/remove, the seed, or the two accounts
- Playwright

## Decisions

### 1. Requests table keyed by rider name and race

- **Choice:** `startgeld_requests (id INTEGER PRIMARY KEY, rider_name TEXT NOT NULL, race_id TEXT NOT NULL, amount_cents INTEGER NOT NULL, status TEXT NOT NULL, UNIQUE (rider_name, race_id))`. `status` is `open` or `closed`. `race_id` is the existing race id (`amateure/rund-um-merken`). No foreign key to `riders`, and no delete when a name is removed from a start list.
- **Why:** The spec identifies a person by the same display name the start list uses, and a race by category plus name. A rider row is not a stable id. Cascading from `riders` would delete the request the spec says must survive removal. Cents avoid float amounts. The unique pair is the one-request rule in the database, not only in the UI.
- **Alternatives:** A `users` table (login keeps accounts in source). Storing euros as REAL (15.00 and 15.0000001). Keying only in application code (a second insert can race past the check).

### 2. The amount comes from the rider, parsed to cents

- **Choice:** The form sends one text field. Accept `15,00` and `15.00` as 1500 cents. Refuse blank, non-numeric, zero, and negative. Display stored cents with a fixed formatter that always prints `15,00 €`, independent of the machine locale.
- **Why:** The sheet has no fee. The spec's observable amount is the German string `15,00 €`. `Intl` on a non-de locale would fail that assertion.
- **Alternatives:** A hardcoded 15 € for every race (the rider cannot state what they paid). Locale-dependent formatting.

### 3. The session name is the rider; the form does not send a name

- **Choice:** The request action requires a verified rider session, reads `cancelled` and the start-list names for that `race_id`, and inserts only when the session display name is on the list, the race is not cancelled, the amount parses, and the unique pair is free. It ignores any name field. A signed-out or admin caller does not insert. Close requires an admin session and sets `status` to `closed` for one id. It does not delete the row.
- **Why:** A hidden name field would let Leo file a request as Jonas B. Admin's display name is Club admin, which is not on a start list, but the role check keeps an admin action from writing a rider request. Same cookie verifier as login, called again in the action. Do not mark the session or the request read `'use cache'`.
- **Alternatives:** Trust the form name (spoofable). Let any signed-in role request (admin could file under their own name if it were ever added to a list).

### 4. Two pages, one overview route already named

- **Choice:** The race view shows a Startgeld form only when the signed-in rider is on that non-cancelled race and has no request for it. After a request exists, that race view shows the stored amount and status and no second form. `/startgeld` lists only the session rider's requests (race name, amount, status). `/reimbursement` stays the admin page: zero rows when the table is empty; otherwise one row per request with a close control. A rider request for `/reimbursement` still redirects home, so that response does not include `15,00 €`.
- **Why:** The login spec already sends riders away from `/reimbursement` and expects no amount there. Putting Leo's list on that URL would fail both specs. The race view is where he asks; `/startgeld` is the list that must hide Jonas B.
- **Alternatives:** Show everyone's requests on the race page filtered in CSS (the other amount is still in the document). One shared URL with a role branch (the rider-refused scenario is defined as not seeing the overview).

### 5. Tests follow the season file and stay on Vitest

- **Choice:** Domain tests use a temp `STARTLIST_DB`, add Leo K. through `addRider`, then request. The cancelled case inserts a fixture race the way `lib/season.test.ts` does. A child process reopens the file for the survival scenario. Render the race form and both pages with the records those functions return. Do not add a browser runner.
- **Why:** The spec requires these scenarios under the project test script. The season suite already proves a second process sees the same file.
- **Alternatives:** Mock SQLite (would not catch the unique constraint or the new-process scenario).

## Risks / Trade-offs

- [Login is not in the tree yet] → Implement this change only after `add-club-login` is applied. The request action uses that change's session verifier and `/reimbursement` page.
- [Empty-overview test from login fails once a row exists] → Keep the empty case for a database with no requests. The login test that asserts no seeded rider name still passes on an empty table. Do not seed a request.
- [Display name and start-list name can drift] → Match the session display name case-sensitively to the start-list name, same rule as duplicate riders. Leo K. matches only `Leo K.`
- [`cacheComponents` could cache an empty overview] → Read requests at request time next to `connection()`, same as calendars. Do not cache the reimbursement page.
- [Existing `data/startlist.sqlite` has no table] → `CREATE TABLE IF NOT EXISTS` on open. Rollback is dropping `startgeld_requests` and removing the routes' request UI. Season races and riders stay.

## Migration Plan

No seed change. Opening the database creates `startgeld_requests` when it is missing. Existing race and rider rows stay. Rollback drops that table and removes `/startgeld`, the race-view form, and the overview rows. `/reimbursement` returns to the empty admin page from login.

## Open Questions

None. The sample amount, the close-only status, and the split between `/startgeld` and `/reimbursement` are fixed in the spec.
