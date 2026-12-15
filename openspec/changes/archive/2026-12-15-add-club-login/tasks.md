# Tasks

## 1. Session

- [x] 1.1 Add a server-only module with the two accounts (`leo` / `leo` → rider Leo K., `admin` / `admin` → admin Club admin) and an httpOnly cookie that stores the role and display name with an HMAC from a constant in that module. Sign-out clears the cookie. A missing or bad signature is signed out. Verify under Vitest: `leo` / `leo` yields rider Leo K.; `admin` / `admin` yields admin Club admin; `leo` / `rider` yields no session; a round-tripped cookie still reads Leo K.; a cookie with a flipped role fails verification.

## 2. Gate

- [x] 2.1 Add `proxy.ts` that redirects a missing or invalid cookie on `/`, `/races/:path*`, and `/reimbursement` to `/login`, redirects a valid session from `/login` to `/`, and skips `_next` and public assets. Verify the shared matcher decision: a signed-out `/` and a signed-out `/reimbursement` go to `/login`, a signed-in `/login` goes to `/`, and `/dsd-logo.png` is not redirected.
- [x] 2.2 Before `listCalendars`, the race read, `addRider`, and `removeRider`, require a verified session and redirect to `/login` when it is missing. Do not mark the session read `'use cache'`. Keep `connection()` on season reads. Verify under Vitest that a signed-out add of "Leo K." to Amateure "Rund um Merken" leaves 6 riders and does not list him, and that a signed-in rider add of "Mia F." reaches count 7.

## 3. Login and header

- [x] 3.1 Add the login screen and a server action that sets the cookie and redirects to `/` on success, or stays on the login screen on failure. A signed-in open of the login screen shows the landing calendars. Verify under Vitest that the login form submits a sign-in name and password, a failed `leo` / `rider` attempt does not show "Rund um Merken", and the signed-in skip decision points at the landing view.
- [x] 3.2 Pass the session into `SiteHeader` so the landing view and a race start list show the display name and a sign-out control. Update `app/shell.test.tsx` to drop the "Not signed in" assertion. Verify a signed-in header shows "Leo K.", the DSD wordmark, and links to `/#amateure`, `/#elite-amateure`, and `/#frauen`, and that sign-out clears the session so a following read is the login screen with no "Rund um Merken".

## 4. Admin overview

- [x] 4.1 Add `/reimbursement`. An admin sees a Startgeld heading and no rider, race, or amount. A rider is redirected to `/`. A signed-out request is the login screen. Verify those three outcomes under Vitest, including that the admin page text contains no seeded rider name such as "Jonas B."

## 5. Slice gate

- [x] 5.1 Run `npm run lint`, `npm run typecheck`, and `npm test` and verify all three pass.

## Workflow follow-up

- Archive the change after review. OpenSpec ignores a Purpose section on a delta for an existing capability, so when archiving, set the purpose in `openspec/specs/app-shell/spec.md` to: "Defines Startlist’s shared club chrome so every page sits under one sticky header with the DSD look."
