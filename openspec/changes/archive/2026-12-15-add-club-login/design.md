# Design

## Context

Next.js 16 App Router app with `cacheComponents` and `partialPrefetching` on. The root layout always renders `SiteHeader`, whose account area is the text "Not signed in". `/` and `/races/[category]/[race]` read SQLite at request time (`await connection()` inside `Suspense`). Add and remove are server actions in `app/race-actions.ts` with no caller check. See proposal.md for why this slice exists.

Next.js 16 names the request interceptor `proxy.ts` (the old `middleware.ts` name is deprecated). Proxy may redirect from a cookie. It is an optimistic check, not the place that authorizes a write. The docs say not to treat Proxy as the session store.

## Goals / Non-Goals

**Goals:**

- One server module that accepts the two accounts and reads or writes the session cookie
- Season pages and race actions refuse a missing or invalid session
- `/reimbursement` renders only for the admin, with no request rows
- Vitest covers the spec scenarios without driving a browser

**Non-Goals:**

- Startgeld rows, amounts, or a SQLite table for requests (RAC-12)
- A password database, OAuth, or a member directory
- Changing add/remove rules, the seed, or the calendar markup

## Decisions

### 1. Two accounts in source, not in SQLite

- **Choice:** A server-only module lists `leo` / `leo` → rider Leo K., and `admin` / `admin` → admin Club admin. Compare the sign-in name and password as exact strings. No hash, no extra accounts, no insert into `data/startlist.sqlite`.
- **Why:** The spec is a stub of two people. The season file is for races and names. Putting passwords there would mix a login stub into the seed.
- **Alternatives:** A `users` table (a directory, which this change excludes). One shared password (riders and admins stay the same person).

### 2. Signed httpOnly cookie

- **Choice:** On success, set an httpOnly cookie whose value is the role and display name plus an HMAC using a constant in that same module. Read it with the Web `cookies()` API in server components and server actions. Reject a missing or bad signature as signed out. Sign-out clears the cookie. The login form is a server action that sets the cookie and redirects to `/`, or redirects back to the login screen on failure.
- **Why:** A reload and a new process both still see the cookie, which is the "survives refresh" and "local persistence" bar. The signature stops a hand-edited cookie from becoming admin. No new table.
- **Alternatives:** An in-memory session id (dies when the dev server restarts; a refresh after that looks signed out). A SQLite session row (extra schema for a stub). An unsigned cookie (anyone can set `role=admin`).

### 3. Gate in Proxy and again next to the data

- **Choice:** `proxy.ts` at the project root redirects to `/login` when the cookie is missing or invalid for `/`, `/races/:path*`, and `/reimbursement`. A valid session that requests `/login` redirects to `/`. The matcher skips `_next`, image optimization, and `public` assets so the wordmark still loads. `app/page.tsx`, the race page, and `addRiderAction` / `removeRiderAction` call the same cookie check before `listCalendars`, the race read, `addRider`, or `removeRider`. A failed check redirects to `/login` and does not write.
- **Why:** Next treats Proxy as an optimistic redirect. The actions are reachable without a document navigation, and today they write straight to SQLite. Both layers use one verifier so the rules cannot drift.
- **Alternatives:** Proxy only (a crafted action still adds Leo K.). Action checks only (a signed-out GET can still render names before any redirect). `middleware.ts` (the Next 16 file convention is `proxy.ts`).

### 4. Header takes the session as props

- **Choice:** `SiteHeader` stays a presentational component: display name plus a sign-out control that posts a server action. The layout reads the cookie and passes the name. Signed-out rendering of the header is not the landing page; `/login` may show the wordmark without the season. Update `app/shell.test.tsx` so the signed-in header shows "Leo K." and no longer expects "Not signed in".
- **Why:** Existing shell tests render the header in jsdom. They should not need a cookie jar. The account requirement is about what a signed-in landing shows.
- **Alternatives:** Read cookies inside the header (pulls the server cookie API into every presentational test).

### 5. Empty admin overview

- **Choice:** `/reimbursement` is a server page. Admin sees a heading "Startgeld" and no rows. A rider is redirected to `/`. No query against a requests table.
- **Why:** RAC-13 asks the admin to reach the overview and the rider not to. RAC-12 owns who asked, which race, the amount, and open or closed.
- **Alternatives:** Build the request list in this change (duplicates RAC-12). Hide the route until RAC-12 (the admin acceptance has nothing to open).

### 6. Tests stay on Vitest

- **Choice:** Unit-test the account check, the cookie sign/verify pair, and the "signed-out add does not call the write". Render the login form, the signed-in header, and the empty overview with props or a small pure decision (`rider` → redirect home, `admin` → overview, signed-out → login). Do not add Playwright.
- **Why:** The club-login spec requires these scenarios under the project test script, same as the shell and the season.
- **Alternatives:** A browser pass for the cookie (slow, and this repo has no Playwright suite).

## Risks / Trade-offs

- [The HMAC secret sits in the repo] → Acceptable for a local stub of two passwords. Do not reuse it if this app is ever hosted.
- [Proxy and the page check disagree] → One shared verifier. Tasks cover both a missing cookie on the page path and a signed-out action.
- [Shell tests still expect "Not signed in"] → Update them in the same slice as the header prop change.
- [`cacheComponents` could cache a redirect] → Do not mark the session read `'use cache'`. Keep `connection()` on season reads as they are.
- [RAC-12 will replace the empty overview] → The route and the admin check stay. The empty copy is the only thing that later change fills in.

## Migration Plan

No data migration. Existing `data/startlist.sqlite` files keep working. Rollback is removing `proxy.ts`, the cookie module, and `/login` and `/reimbursement`. The header returns to the placeholder with the code.

When this change is archived, set the purpose in `openspec/specs/app-shell/spec.md` to: "Defines Startlist’s shared club chrome so every page sits under one sticky header with the DSD look." A Purpose section on the app-shell delta is ignored.

## Open Questions

None. Account names, the overview route, and the split with RAC-12 are fixed in the specs.
