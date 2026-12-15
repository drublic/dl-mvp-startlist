# Proposal

## Why

The club still plans the season in Excel: three category tabs, races with Meldeschluss, and the names on each start list. The shell is already running with the club chrome. This change replaces that spreadsheet for Live 1 so a refresh keeps the calendars and the names.

## What Changes

- Show a calendar for **Amateure**, **Elite-Amateure**, and **Frauen** under the existing sticky header
- Each race shows name, weekday, date, and Meldeschluss (the deadline, not an entry-form link)
- Open a race to see its start list: rider names only, with a count equal to how many names are listed
- Add or remove a name on a race that is still on; the count updates and the change survives a refresh (SQLite on disk)
- Cancelled races stay on the calendar; add and remove do nothing, and the cancelled state is obvious
- Seed once from the season sheet (no ongoing Sheets sync, no rad-net fetch). Race rows only — notes and Stichtag rows are not races
- **BREAKING:** the landing empty state goes away. The home view shows the three calendars instead of “the season list is empty”

## Capabilities

### New Capabilities

- `category-calendar`: The three category calendars and the race fields on each row, including cancelled races that stay listed
- `start-list`: The names on one race, the participant count, add/remove while the race is on, and on-disk persistence across refresh

### Modified Capabilities

- `app-shell`: Remove the empty-landing requirement (calendars replace it). Primary nav leaves stub-only behaviour and opens the three category calendars. Header, brand, and account placeholder stay

## Impact

- Landing page and header nav in the existing Next.js app; new race view under the shared layout
- New SQLite file on disk and a one-time seed transcribed from `race-planner-season-example.xlsx` (Amateure *Rund um Merken* on 29.03. has six riders; *Rund in Rheinbach — cancelled* is on the Amateur calendar)
- Shell Vitest that asserts an empty landing and no “Amateure” text must be updated; header and brand checks stay
- Out of scope: Startgeld, club login, hosting, entry-form or Ausschreibung URLs, Stichtage, rad-net polish, a CI suite
