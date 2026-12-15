# Spec Delta

## Purpose

Shows the club season as three category calendars so a rider can see every race, its deadline, and whether it was cancelled.

## ADDED Requirements

### Requirement: Three category calendars
The landing view SHALL show a calendar for Amateure, Elite-Amateure, and Frauen under the shared header. Primary navigation SHALL include those three categories and SHALL bring the chosen calendar into view.

#### Scenario: All three calendars are on the landing view
- **WHEN** the user opens the app
- **THEN** the landing view shows calendars titled Amateure, Elite-Amateure, and Frauen
- **AND** primary navigation offers those three categories

#### Scenario: Navigation reaches a category
- **WHEN** the user activates Frauen in the primary navigation
- **THEN** the Frauen calendar is in view

### Requirement: Race row fields
Each calendar race SHALL show its name, weekday, and date as on the season sheet. When the sheet has a Meldeschluss, the race SHALL show that deadline as a date. Meldeschluss SHALL NOT be presented as an entry-form link. A race with no Meldeschluss on the sheet SHALL still be listed, without an invented deadline.

#### Scenario: Merken shows its deadline
- **WHEN** the user views the Amateure calendar
- **THEN** "Rund um Merken" shows weekday Sonntag, date 29.03., and Meldeschluss 25.03.

#### Scenario: A race with no deadline stays listed
- **WHEN** the user views the Amateure calendar
- **THEN** "Rund um die Kö (Düsseldorf)" is listed
- **AND** it does not show a Meldeschluss date

### Requirement: Sheet race rows are seeded
On first load, before any rider is added or removed, each calendar SHALL list the race rows from that category's sheet, in sheet order. Notes and Stichtag rows SHALL NOT appear as races.

#### Scenario: Category race counts match the sheet
- **WHEN** the user opens each calendar before any rider is added or removed
- **THEN** Amateure lists 10 races, Elite-Amateure lists 4 races, and Frauen lists 8 races
- **AND** no calendar row is a Stichtag or a notes line

### Requirement: Cancelled races stay listed
A race whose sheet name marks it cancelled SHALL remain on its calendar and SHALL be shown as cancelled.

#### Scenario: Rheinbach stays on the Amateur calendar
- **WHEN** the user views the Amateure calendar
- **THEN** "Rund in Rheinbach — cancelled" is listed
- **AND** the app shows that the race is cancelled

#### Scenario: Frauen Rheinbach stays listed
- **WHEN** the user views the Frauen calendar
- **THEN** "Rund in Rheinbach (Frauen) — cancelled" is listed
- **AND** the app shows that the race is cancelled
