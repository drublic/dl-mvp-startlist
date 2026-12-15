# Tasks

Apply this change only after `add-club-login` is in the tree. Use that change's session verifier and `/reimbursement` page. Do not add a second login.

## 1. Requests in SQLite

- [x] 1.1 Add `startgeld_requests` in `getDb` (`CREATE TABLE IF NOT EXISTS`, unique on rider name and race id, amount in cents, status `open` or `closed`). Add parse and create helpers that accept `15,00` and `15.00` as 1500 cents, refuse blank, non-numeric, zero, and negative, and insert only when that rider name is on a non-cancelled race and no row exists for that pair. The rider name is an argument, not a form field. Verify under Vitest with a temp database: Leo K. added to Amateure "Rund um Merken" (7 riders) requesting `15,00` stores one open request and the count stays 7; Leo K. absent stores nothing; `0` stores nothing; a second `20,00` leaves the stored amount at 15,00 € and open; Elite-Amateure "Rund um Merken" with Leo K. on it stores a second request; a cancelled fixture that lists Leo K. stores nothing and stays cancelled.

- [x] 1.2 Add list-by-rider, list-all, and close. Close sets `closed` and keeps the row. Removing the rider does not delete the row. Verify under Vitest: Leo K.'s list shows his 15,00 € Merken request and does not show Jonas B.'s 12,00 € request for the same race; closing Leo K.'s request leaves it listed as closed; removing Leo K. from Merken leaves the request at 15,00 € and open; a new process that opens the same file still sees that request.

## 2. Rider request and own list

- [x] 2.1 On a non-cancelled race, show a Startgeld amount form only when the signed-in rider's display name is on that start list and they have no request for it. The server action reads the rider name from the verified rider session, ignores any name in the form, and does not insert when the caller is signed out or is the admin. After a request exists, the race view shows `15,00 €` and open and no second form. Verify under Vitest: the form is offered for Leo K. on Merken and withheld when he is absent or the race is cancelled; a signed-out call stores nothing; a successful `15,00` leaves 7 riders.

- [x] 2.2 Add `/startgeld` listing only the signed-in rider's requests (race name, amount, status). A signed-out open shows the login screen. Verify under Vitest that Leo K.'s page shows `15,00 €` for "Rund um Merken" and does not show Jonas B.

## 3. Admin overview

- [x] 3.1 Fill `/reimbursement` from the requests table. An admin with no rows sees the Startgeld overview and no rider, race, or amount. An admin sees Leo K., "Rund um Merken", `15,00 €`, and open, and can mark that row closed so the overview and Leo K.'s own list both show closed and the row remains. A rider opening `/reimbursement` is redirected home and that response does not show `15,00 €`. A signed-out open is the login screen. Do not cache the request read. Verify those outcomes under Vitest.

## 4. Slice gate

- [x] 4.1 Run `npm run lint`, `npm run typecheck`, and `npm test` and verify all three pass.

## Workflow follow-up

- Archive the change after review. The new `startgeld` spec has a Purpose section; archive copies it into `openspec/specs/startgeld/spec.md`.
