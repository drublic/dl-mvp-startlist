# Tasks

## 1. Parser and fixture

- [x] 1.1 Check in an HTML fixture of the Ausschreibungen table with the spec rows: "2. Weihnachts-Stadion-Cross Nienhagen - 5. Lauf CX-Cup NDS Finale" (`Sa, 19.12.2026 bis Sa, 19.12.2026`, Meldeschluss `14.12.2026`, Ausgeschrieben), "Winterbahnmeisterschaft Büttgen 2026 p/b Broich Catering" (`Sa, 19.12.2026 bis So, 20.12.2026`, Meldeschluss `05.12.2026`), and "MTB Rennen 'Rund um den Madlower Badesee' Cottbus" (empty Meldeschluss, Vorläufiger Termin), plus a second fixture that omits the cross. Parse cells in Datum, title, Ort, Disziplin, LV, Meldeschluss, Status order and ignore the detail cell. Map the leading weekday to Montag–Sonntag, drop that token and any later `bis <weekday>,` from the date label, and keep Meldeschluss only when it is `DD.MM.YYYY`. Verify under Vitest, without calling rad-net.de: the cross is first and shows Samstag and `19.12.2026 bis 19.12.2026`; Büttgen shows Samstag and `19.12.2026 bis 20.12.2026` with Meldeschluss `05.12.2026`; Cottbus has no Meldeschluss; neither Ausgeschrieben nor Vorläufiger Termin is cancelled.

## 2. Official races in SQLite

- [x] 2.1 Add `official_races` from `getDb()` (`id`, `slug`, `name`, `weekday`, `date_label`, `meldeschluss`, `position`) and do not insert those rows into `races`. A successful parse replaces the official list in one transaction, in table order, with ids `official/<slug>` and `official/<slug>-<position>` when a slug repeats. Fetch failure, non-HTML, or zero parsed rows writes nothing and reports failure. Verify under Vitest on a temp `STARTLIST_DB`: the first fixture imports in order; the second fixture removes the cross and keeps Büttgen; a failed import leaves Büttgen in place; Amateure "Rund um Merken" still has Jonas B., Tim R., Paul W., Alex M., Erik S., and Max H. with count 6; "Rund in Rheinbach — cancelled" stays cancelled.
- [x] 2.2 Verify durability by opening the same SQLite file in a new process: Büttgen is still listed with Samstag, `19.12.2026 bis 20.12.2026`, and Meldeschluss `05.12.2026`.

## 3. Official list under the shell

- [x] 3.1 Add an "Official races" link on the landing main to `/official`. Do not add a primary-nav link. The page lists imported titles in order with weekday, date, and Meldeschluss only when present, under the shared header. Wrap the read in `Suspense` and call `connection()` before it. Before any import the list shows no titles. Verify a component render of the landing still shows the three category regions and the new link, and a render of the official list shows the cross first with Samstag and `19.12.2026 bis 19.12.2026`, shows Büttgen's deadline as text that is not a link, shows Cottbus with no Meldeschluss, and shows neither race as cancelled. Confirm `app/shell.test.tsx` still expects only the three `/#…` nav links.
- [x] 3.2 Add `/official/[slug]` under the root layout for one imported race: weekday, date, Meldeschluss when present, participant count 0, no rider names, and no add or remove control. Use the same `connection()` plus `Suspense` path. An import control on `/official` posts a server action that fetches `https://www.rad-net.de/rad-net-ausschreibungen.htm` and replaces the list, or shows "Import failed" and leaves the stored rows. Verify the Büttgen detail shows count 0 and no add or remove, and a failed action leaves that title on the list.

## 4. Slice gate

- [x] 4.1 Run `npm run lint`, `npm run typecheck`, and `npm test` and verify all three pass.

## Workflow follow-up

- Archive the change after review so `official-race-list` lands in `openspec/specs/`.
