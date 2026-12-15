# Tasks

## 1. Season database and seed

- [ ] 1.1 Add a server-only `node:sqlite` module that opens `data/startlist.sqlite` (override with `STARTLIST_DB`), creates category, race, and rider tables, and gitignores the database file plus its WAL/SHM sidecars. Verify a temp file is created and the tables exist.
- [ ] 1.2 Check in a seed transcription of the sheet's race rows only (10 Amateure, 4 Elite-Amateure, 8 Frauen), including sheet order, weekday, date text, Meldeschluss or null, rider names, and `cancelled` when the name contains `— cancelled`. Seed only when the race table is empty. Verify a fresh database lists those counts, lists no Stichtag or notes row, shows Amateure "Rund um Merken" on Sonntag 29.03. with Meldeschluss 25.03. and the six names in sheet order, shows "Rund um die Kö (Düsseldorf)" with no Meldeschluss, and shows both Rheinbach titles as cancelled with empty lists.

## 2. Start-list edits

- [ ] 2.1 Implement add (trim, reject blank, reject a duplicate on that race, otherwise append) and remove (delete one matching name; missing name is a no-op). Both no-op when the race is cancelled. Verify: adding "Leo K." to Amateure "Rund um Merken" yields count 7; a blank name and a second "Jonas B." leave the count at 6; removing Max H. yields count 5; adding "Jonas B." or removing a name on "Rund in Rheinbach — cancelled" leaves that list empty.
- [ ] 2.2 Verify persistence by closing the database and opening the same file again: "Leo K." is still on Merken with count 7, and the cancelled Rheinbach race is still listed as cancelled.

## 3. Calendars under the shell

- [ ] 3.1 Replace the empty landing with three calendars (Amateure, Elite-Amateure, Frauen) in sheet order, each race showing name, weekday, date, and Meldeschluss only when present. Wrap the SQLite read in `Suspense` and call `connection()` before the read so `cacheComponents` does not prerender the file. Verify a render of the calendar UI shows Merken's deadline, lists "Rund um die Kö (Düsseldorf)" without a deadline, and shows both cancelled Rheinbach titles as cancelled.
- [ ] 3.2 Point primary nav at `#amateure`, `#elite-amateure`, and `#frauen`, and keep the shared sticky header (DSD wordmark and account placeholder) on the landing view. Update `app/shell.test.tsx` so it no longer requires the empty-state copy or forbids "Amateure". Verify the header test still checks the wordmark, sticky rule, and club tokens, and that nav activation targets the Frauen calendar.

## 4. Race page

- [ ] 4.1 Add `/races/[category]/[race]` under the root layout, showing that race's names in order, the participant count, weekday, date, and Meldeschluss when present. On a race that is not cancelled, include an add form and a remove control per name, posted through server actions. On a cancelled race, show that it is cancelled and do not offer add/remove. Use the same `connection()` plus `Suspense` read path. Verify the Merken view shows the six seeded names and count 6, and the Rheinbach view shows cancelled with an empty list and no add/remove controls.
- [ ] 4.2 Wire the server actions to the domain operations and confirm the race view's header is the shared one (wordmark, three category links, account placeholder). Verify submitting Leo K. on Merken shows him and count 7, and the domain rejection still covers an attempted add on Rheinbach.

## 5. Slice gate

- [ ] 5.1 Run `npm run lint`, `npm run typecheck`, and `npm test` and verify all three pass.

## Workflow follow-up

- Archive the change after review. When archiving, update the `app-shell` purpose so it no longer describes an empty landing.
