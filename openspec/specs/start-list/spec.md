# start-list Specification

## Purpose

Shows the names on one race in one category, keeps the count equal to that list, and stores edits in a SQLite file on disk so a new process sees them.

## Requirements

### Requirement: Start list is the names on that race
Opening a race SHALL show the rider names on that race in that category. Each entry SHALL be a name only, with no interested, registered, or DNS status. The race view SHALL also show the weekday, the date, the Meldeschluss when the race has one, and the participant count. The count SHALL equal the number of names shown.

#### Scenario: Merken is seeded with six riders
- **WHEN** the user opens Amateure "Rund um Merken" before any rider is added or removed
- **THEN** the start list shows Jonas B., Tim R., Paul W., Alex M., Erik S., and Max H., in that order
- **AND** the participant count is 6
- **AND** the view shows Sonntag, 29.03., and Meldeschluss 25.03.

#### Scenario: Elite Merken is a different race
- **WHEN** the user opens Elite-Amateure "Rund um Merken" before any rider is added or removed
- **THEN** the start list shows Alex M. and the participant count is 1

#### Scenario: Frauen Merken is a different race
- **WHEN** the user opens Frauen "Rund um Merken (Frauen)" before any rider is added or removed
- **THEN** the start list shows Lea K., Mira S., Nora H., and Sara W., and the participant count is 4

### Requirement: Add a rider to a race that is on
On a race that is not cancelled, the user SHALL add a rider by name. The name SHALL be trimmed of leading and trailing whitespace. An empty result SHALL NOT be added. A name that matches an existing name on that same race after trimming, compared case-sensitively, SHALL NOT be added again. Otherwise the name SHALL appear on that start list and the participant count SHALL increase by one.

#### Scenario: Add a rider to an existing race
- **GIVEN** the Amateure calendar includes "Rund um Merken" on 29.03.
- **AND** the start list has 6 riders
- **WHEN** the user adds "Leo K." to that race
- **THEN** "Leo K." appears on the start list
- **AND** the participant count is 7

#### Scenario: Blank and duplicate names are ignored
- **GIVEN** Amateure "Rund um Merken" lists Jonas B. among 6 riders
- **WHEN** the user adds an empty name
- **THEN** the start list still has 6 riders
- **WHEN** the user adds "  Jonas B.  "
- **THEN** Jonas B. appears once and the participant count stays 6

#### Scenario: Different case is a different name
- **GIVEN** Amateure "Rund um Merken" lists Jonas B. among 6 riders
- **WHEN** the user adds "jonas b."
- **THEN** "jonas b." appears on the start list
- **AND** Jonas B. still appears once
- **AND** the participant count is 7

### Requirement: Remove a rider from a race that is on
On a race that is not cancelled, the user SHALL remove a name from that race's start list. The name SHALL disappear and the participant count SHALL decrease by one. Removing a name that is not on the list SHALL leave the list unchanged.

#### Scenario: Remove a seeded rider
- **GIVEN** Amateure "Rund um Merken" lists Max H. and the participant count is 6
- **WHEN** the user removes Max H. from that race
- **THEN** Max H. is not on the start list
- **AND** the participant count is 5

#### Scenario: Remove a name that is absent
- **GIVEN** Amateure "Rund um Merken" does not list Leo K. and the participant count is 6
- **WHEN** the user removes "Leo K." from that race
- **THEN** the start list is unchanged
- **AND** the participant count stays 6

### Requirement: Same title in another category stays unchanged
A race SHALL be identified by its category and its name. Adding or removing a name on one category's race SHALL NOT change another category's race that shares the title.

#### Scenario: Leo K. is only on Amateure Merken
- **GIVEN** the user has added "Leo K." to Amateure "Rund um Merken"
- **WHEN** the user opens Elite-Amateure "Rund um Merken"
- **THEN** the start list shows Alex M. only
- **AND** the participant count is 1

#### Scenario: Herforder names stay in Amateure
- **WHEN** the user opens both "12. Herforder Frühjahrspreis" races before any rider is added or removed
- **THEN** the Amateure start list shows Jonas B. and Tim R.
- **AND** the Elite-Amateure start list has no names

### Requirement: Cancelled race rejects changes
A cancelled race view SHALL show that the race is cancelled and SHALL NOT offer add or remove controls. An add or a remove invoked on a cancelled race SHALL leave that start list unchanged, including when the list already contains a name.

#### Scenario: Cancelled race rejects adds
- **GIVEN** "Rund in Rheinbach — cancelled" is on the Amateure calendar
- **AND** that start list is empty
- **WHEN** the user adds "Jonas B." to that race
- **THEN** the start list does not change
- **AND** the app shows that the race is cancelled

#### Scenario: Cancelled race view has no edit controls
- **WHEN** the user opens Amateure "Rund in Rheinbach — cancelled"
- **THEN** the view offers no add control and no remove control
- **AND** the app shows that the race is cancelled

#### Scenario: Cancelled removal keeps an existing rider
- **GIVEN** a cancelled race lists "Jonas B." (a fixture, not the seeded empty Rheinbach list)
- **WHEN** a remove of "Jonas B." is invoked on that race
- **THEN** "Jonas B." remains on the start list
- **AND** the participant count is 1

### Requirement: Edits survive a new process
Calendars and start lists SHALL be stored in a SQLite database file on local disk. After the process that wrote an edit exits, a new process that opens the same file SHALL show the same races, cancelled state, names, and participant counts.

#### Scenario: A new process keeps Leo K. on Merken
- **GIVEN** the user has added "Leo K." to Amateure "Rund um Merken" and the participant count is 7
- **WHEN** a new process opens the same database file
- **THEN** "Leo K." appears on the start list
- **AND** the participant count is 7

#### Scenario: A new process keeps a removal
- **GIVEN** the user has removed Max H. from Amateure "Rund um Merken" and the participant count is 5
- **WHEN** a new process opens the same database file
- **THEN** Max H. is not on the start list
- **AND** the participant count is 5

#### Scenario: A new process keeps Rheinbach cancelled
- **WHEN** a new process opens the seeded database file
- **THEN** "Rund in Rheinbach — cancelled" is listed
- **AND** the app shows that the race is cancelled

### Requirement: Start-list scenarios run under Vitest
Start-list scenarios for this capability SHALL be automated tests that run under Vitest through the project test script.

#### Scenario: Test runner is Vitest
- **WHEN** the start-list scenarios are executed
- **THEN** they run under Vitest via the project test script
