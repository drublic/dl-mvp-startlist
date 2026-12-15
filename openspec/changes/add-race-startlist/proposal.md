# Proposal

## Why

The club still plans the season in Excel: three category tabs, races with Meldeschluss, and the names on each start list. The shell is already running with the club chrome. This change replaces that spreadsheet for Live 1 so the calendars and the names stay in a SQLite file on disk.

## What Changes

- Show a calendar for **Amateure**, **Elite-Amateure**, and **Frauen** under the existing sticky header
- Each race shows name, weekday, date, and Meldeschluss (the deadline, not an entry-form link)
- Each calendar row opens that race’s start list in that category: rider names only, with a count equal to how many names are listed
- Add or remove a name on a race that is still on; the count updates and the change is still there after the process exits and a new one opens the same database file
- Cancelled races stay on the calendar, show no add/remove controls, and reject add/remove if invoked
- Seed once from the race inventory in the category-calendar spec (no ongoing Sheets sync, no rad-net fetch). Notes and Stichtag rows are not races. The same title in two categories is two races
- **BREAKING:** the landing empty state goes away. The home view shows the three calendars instead of “the season list is empty”

## Capabilities

### New Capabilities

- `category-calendar`: The three category calendars, the seeded race rows, and the link from a row to that race’s start list
- `start-list`: The names on one race in one category, the participant count, add/remove while the race is on, and SQLite persistence across a process restart

### Modified Capabilities

- `app-shell`: Remove the empty-landing requirement (calendars replace it). Primary nav leaves stub-only behaviour and links to `/#amateure`, `/#elite-amateure`, and `/#frauen` on the landing view, including from a race page. Header, brand, and account placeholder stay

## Impact

- Landing page and header nav in the existing Next.js app; new race view under the shared layout
- New SQLite file on disk. The seed is the ordered inventory in `specs/category-calendar/spec.md` (the workbook is not in the repo). Amateure *Rund um Merken* on 29.03. has six riders; *Rund in Rheinbach — cancelled* is on the Amateur calendar
- `@types/node` must move off `^20` so `node:sqlite` typechecks
- Shell Vitest that asserts an empty landing and no “Amateure” text must be updated; header and brand checks stay
- Out of scope: Startgeld, club login, hosting, entry-form or Ausschreibung URLs, Stichtage, Uhrzeit, rad-net polish, a CI suite
