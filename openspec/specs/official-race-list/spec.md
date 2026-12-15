# official-race-list Specification

## Purpose

Brings the published rad-net announcements into Startlist as their own list, with name, weekday, date, and Meldeschluss, without changing the club calendars or the riders on them.

## Requirements

### Requirement: Official list is separate from the club calendars
The landing view SHALL offer a link to an official-race list titled "Official races". That list SHALL NOT be a section of Amateure, Elite-Amateure, or Frauen. The three club calendars SHALL keep their seeded races, order, weekdays, dates, deadlines, cancelled flags, and riders.

#### Scenario: Landing opens the official list
- **WHEN** the user opens the landing view
- **THEN** it still shows calendars titled Amateure, Elite-Amateure, and Frauen
- **AND** it links to a view titled "Official races"

#### Scenario: Club season is unchanged by the new view
- **WHEN** the user opens the Amateure calendar before any rider is added or removed
- **THEN** "Rund um Merken" still shows Sonntag, 29.03., Meldeschluss 25.03., and six riders
- **AND** "Rund in Rheinbach — cancelled" is still listed as cancelled

### Requirement: Import copies the published table
The official-race view SHALL let the user import the published Ausschreibungen table. Each imported row SHALL keep its title. The weekday SHALL be the start day of Datum, shown as Montag, Dienstag, Mittwoch, Donnerstag, Freitag, Samstag, or Sonntag. The date SHALL be the published Datum after that weekday token. Rows SHALL appear in published order. The view SHALL use the shared sticky header.

#### Scenario: A dated row keeps title, weekday, and date
- **WHEN** the user imports a table whose first row is "2. Weihnachts-Stadion-Cross Nienhagen - 5. Lauf CX-Cup NDS Finale" with Datum "Sa, 19.12.2026 bis Sa, 19.12.2026"
- **THEN** the official list shows that title first
- **AND** it shows Samstag and "19.12.2026 bis 19.12.2026"

#### Scenario: The list is empty before an import
- **WHEN** the user opens "Official races" before any import
- **THEN** it shows no race titles

### Requirement: Meldeschluss is a deadline date
When the published Meldeschluss cell has a date, the official list SHALL show that date as a deadline labelled Meldeschluss. The deadline SHALL NOT be a link. When the cell is empty, the row SHALL still be listed and SHALL show no Meldeschluss.

#### Scenario: A deadline stays a date
- **WHEN** the user imports a row "Winterbahnmeisterschaft Büttgen 2026 p/b Broich Catering" with Meldeschluss 05.12.2026
- **THEN** that race shows Meldeschluss 05.12.2026
- **AND** that deadline is not a link

#### Scenario: An empty deadline is not invented
- **WHEN** the user imports "MTB Rennen 'Rund um den Madlower Badesee' Cottbus" with an empty Meldeschluss
- **THEN** that title is on the official list
- **AND** it does not show a Meldeschluss date

### Requirement: Multi-day dates stay as published
A Datum that spans more than one day SHALL keep the start weekday and the full date span. The app SHALL NOT replace that span with a single day.

#### Scenario: A two-day event keeps both dates
- **WHEN** the user imports "Winterbahnmeisterschaft Büttgen 2026 p/b Broich Catering" with Datum "Sa, 19.12.2026 bis So, 20.12.2026"
- **THEN** that race shows Samstag and "19.12.2026 bis 20.12.2026"

### Requirement: Published status is not a cancellation
A row whose status is Ausgeschrieben or Vorläufiger Termin SHALL be listed and SHALL NOT be shown as cancelled.

#### Scenario: Ausgeschrieben is not cancelled
- **WHEN** the user imports a row with status Ausgeschrieben
- **THEN** that race is on the official list
- **AND** it is not shown as cancelled

#### Scenario: A provisional date is not cancelled
- **WHEN** the user imports "MTB Rennen 'Rund um den Madlower Badesee' Cottbus" with status Vorläufiger Termin
- **THEN** that race is on the official list
- **AND** it is not shown as cancelled

### Requirement: Imported races have no riders
An imported race SHALL show no rider names and a participant count of 0. The import SHALL NOT add or remove riders on any club race.

#### Scenario: An imported race has an empty start list
- **WHEN** the user opens an imported race
- **THEN** it shows no rider names
- **AND** the participant count is 0

#### Scenario: Merken's riders survive the import
- **GIVEN** Amateure "Rund um Merken" has Jonas B., Tim R., Paul W., Alex M., Erik S., and Max H.
- **WHEN** the user imports the published table
- **THEN** that start list still shows those six names and the participant count is 6

### Requirement: A repeat import refreshes only the official list
A later import SHALL replace the official list with the current table, in that table's order. Races no longer in the table SHALL leave the official list. Club calendars, their riders, and their cancelled flags SHALL stay as they were.

#### Scenario: A dropped announcement leaves the official list
- **GIVEN** the official list includes "2. Weihnachts-Stadion-Cross Nienhagen - 5. Lauf CX-Cup NDS Finale"
- **WHEN** the user imports a table that does not include that title
- **THEN** that title is no longer on the official list
- **AND** Amateure "Rund in Rheinbach — cancelled" is still listed as cancelled

### Requirement: A failed import leaves stored races in place
When the published table cannot be read, the app SHALL tell the user the import failed. The official list and the club calendars SHALL remain as they were before that attempt.

#### Scenario: A failed import keeps the previous official list
- **GIVEN** the official list includes "Winterbahnmeisterschaft Büttgen 2026 p/b Broich Catering"
- **WHEN** the user imports and the published table cannot be read
- **THEN** the view says the import failed
- **AND** that title is still on the official list
- **AND** Amateure "Rund um Merken" still has six riders

### Requirement: The official list survives a restart
Imported races SHALL remain after the process exits and a new process opens the same database file.

#### Scenario: Refresh keeps an imported race
- **GIVEN** the user has imported "Winterbahnmeisterschaft Büttgen 2026 p/b Broich Catering" with Meldeschluss 05.12.2026
- **WHEN** a new process opens the same database file
- **THEN** the official list still shows that title, Samstag, "19.12.2026 bis 20.12.2026", and Meldeschluss 05.12.2026

### Requirement: Official-list scenarios run under Vitest
Official-list scenarios for this capability SHALL be automated tests that run under Vitest through the project test script. Those tests SHALL use a saved table and SHALL NOT call rad-net.de.

#### Scenario: Test runner is Vitest
- **WHEN** the official-list scenarios are executed
- **THEN** they run under Vitest via the project test script
