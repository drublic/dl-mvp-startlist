# Proposal

## Why

Official race announcements — name, weekday, date, and Meldeschluss — are published on [rad-net.de](https://www.rad-net.de/rad-net-ausschreibungen.htm). Startlist only has the club sheet, so new races and deadline changes are copied by hand. This is [RAC-10](https://linear.app/raceplanner/issue/RAC-10/import-official-race-list-from-rad-netde).

## What Changes

- Import the published Ausschreibungen table into SQLite: title, weekday, and date from Datum, plus Meldeschluss when that cell has a date
- Meldeschluss stays a deadline. It is never an entry-form or Ausschreibung link. An empty Meldeschluss (a Vorläufiger Termin) is still imported, with no invented date
- A multi-day Datum stays as published: the start weekday and the date span. Ausgeschrieben and Vorläufiger Termin are not cancelled
- The official list is its own view. It does not join Amateure, Elite-Amateure, or Frauen, and imported races start with no riders
- A repeat import refreshes that official list from the current table. It does not rewrite the seeded club season
- The seeded calendars stay as they are: Amateure *Rund um Merken* still has its six names, and *Rund in Rheinbach* stays cancelled

## Capabilities

### New Capabilities

- `official-race-list`: The imported rad-net announcements, kept apart from the three club calendars, with deadline dates and no riders

### Modified Capabilities

None. `category-calendar` and `start-list` keep the seeded season and the names on those races. `app-shell` already shares the header with later pages.

## Impact

- New official-list view in the existing Next.js app, under the shared header. Club calendar routes and rider add/remove stay as specified
- New SQLite rows for official races, separate from the category race tables so a filled club database can still take an import. The seed path is unchanged
- Tests use a saved table fixture. They do not call rad-net.de
- Assumption: someone asks for the import (a control on the official-list view). The app does not fetch on every page load, and there is no scheduled sync
- Out of scope: assigning imported races to a club category, copying riders onto them, Ort, Disziplin, Landesverband, the detail link, filtering the list, replacing the spreadsheet seed, hosting, Startgeld, and club login
