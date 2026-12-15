# Tasks

## 1. Season database and seed

- [ ] 1.1 Raise `@types/node` from `^20` to a 22.x or later release that declares `node:sqlite`, then add a server-only module that opens `data/startlist.sqlite` (override with `STARTLIST_DB`), creates category, race, and rider tables, and gitignores the database file plus its WAL/SHM sidecars. Verify `npm run typecheck` resolves `node:sqlite` and a temp file is created with those tables.
- [ ] 1.2 Check in a seed transcription of the ordered inventory in `specs/category-calendar/spec.md` (10 Amateure, 4 Elite-Amateure, 8 Frauen), including weekday, date text, Meldeschluss or null, rider names, and `cancelled` when the name contains `— cancelled`. Seed only when the race table is empty. Ids include the category so shared titles stay distinct. Verify a fresh database matches every race in those three scenarios, in that order, and lists no Stichtag or notes row. Run that check under Vitest.

## 2. Start-list edits

- [ ] 2.1 Implement add (trim, reject blank, reject a case-sensitive duplicate on that same race, otherwise append) and remove (delete one matching name; a missing name is a no-op). Both no-op when the race is cancelled, even if a name is already on the list. Verify under Vitest: adding "Leo K." to Amateure "Rund um Merken" yields count 7; an empty name and "  Jonas B.  " leave the count at 6 with one Jonas B.; adding "jonas b." yields count 7 with both casings; removing Max H. yields count 5; removing "Leo K." before he is added leaves count 6; adding "Jonas B." to "Rund in Rheinbach — cancelled" leaves that list empty; on a fixture cancelled race that already lists Jonas B., remove leaves him and the count at 1; after Leo K. is on Amateure Merken, Elite-Amateure Merken is still only Alex M.
- [ ] 2.2 Verify durability by exiting the process and opening the same SQLite file in a new one: "Leo K." is still on Merken with count 7, Max H. is still absent with count 5, and "Rund in Rheinbach — cancelled" is still listed as cancelled.

## 3. Calendars under the shell

- [ ] 3.1 Replace the empty landing with three calendars (Amateure, Elite-Amateure, Frauen) in inventory order. Each row shows name, weekday, date, and Meldeschluss only when present, and links to `/races/[category]/[race]`. Wrap the SQLite read in `Suspense` and call `connection()` before the read so `cacheComponents` does not prerender the file. Verify a render shows Merken's deadline, lists "Rund um die Kö (Düsseldorf)" without a deadline, shows both cancelled Rheinbach titles as cancelled, and activating Amateure "Rund um Merken" opens its start list with count 6.
- [ ] 3.2 Point primary nav at `/#amateure`, `/#elite-amateure`, and `/#frauen`, and keep the shared sticky header (DSD wordmark and account placeholder) on the landing view. Update `app/shell.test.tsx` so it no longer requires the empty-state copy or forbids "Amateure". Verify the header test still checks the wordmark, sticky rule, and club tokens, and that the Frauen link is `/#frauen` and brings that calendar into view while the other two calendars stay on the page.

## 4. Race page

- [ ] 4.1 Add `/races/[category]/[race]` under the root layout, showing that race's names in order, the participant count, weekday, date, and Meldeschluss when present. On a race that is not cancelled, include an add form and a remove control per name, posted through server actions. On a cancelled race, show that it is cancelled and do not offer add or remove controls. Use the same `connection()` plus `Suspense` read path. Verify the Merken view shows the six seeded names, count 6, Sonntag, 29.03., and Meldeschluss 25.03., and the Rheinbach view shows cancelled with an empty list and no add or remove controls.
- [ ] 4.2 Wire the server actions to the domain operations and confirm the race view's header is the shared one (wordmark, the three `/#…` category links, account placeholder). Verify submitting Leo K. on Merken shows him and count 7, the domain rejection still covers an attempted add on Rheinbach, and activating Frauen in that header lands on the landing view at `/#frauen` with the Frauen calendar in view.

## 5. Slice gate

- [ ] 5.1 Run `npm run lint`, `npm run typecheck`, and `npm test` and verify all three pass.

## Workflow follow-up

- Archive the change after review. OpenSpec ignores a Purpose section on a delta for an existing capability, so when archiving, set the purpose in `openspec/specs/app-shell/spec.md` to: "Defines Startlist’s shared club chrome so every page sits under one sticky header with the DSD look."
