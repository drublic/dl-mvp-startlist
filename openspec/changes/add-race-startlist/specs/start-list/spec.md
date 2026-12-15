# Spec Delta

## Purpose

Shows the names on one race, keeps the count equal to that list, and stores edits on disk so a refresh does not lose them.

## ADDED Requirements

### Requirement: Start list is the names on that race
Opening a race SHALL show the rider names on that race in that category, and no other status. The participant count SHALL equal the number of names shown.

#### Scenario: Merken is seeded with six riders
- **WHEN** the user opens Amateure "Rund um Merken" before any rider is added or removed
- **THEN** the start list shows Jonas B., Tim R., Paul W., Alex M., Erik S., and Max H., in that order
- **AND** the participant count is 6

#### Scenario: Other categories keep their own names
- **WHEN** the user opens Elite-Amateure "Rund um Merken" before any rider is added or removed
- **THEN** the start list shows Alex M. and the participant count is 1
- **WHEN** the user opens Frauen "Rund um Merken (Frauen)" before any rider is added or removed
- **THEN** the start list shows Lea K., Mira S., Nora H., and Sara W., and the participant count is 4

### Requirement: Add a rider to a race that is on
On a race that is not cancelled, the user SHALL add a rider by name. The name SHALL appear on that race's start list and the participant count SHALL increase by one. A blank name SHALL NOT be added. A name already on that list SHALL NOT be added again.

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
- **WHEN** the user adds "Jonas B." again
- **THEN** Jonas B. appears once and the participant count stays 6

### Requirement: Remove a rider from a race that is on
On a race that is not cancelled, the user SHALL remove a name from that race's start list. The name SHALL disappear and the participant count SHALL decrease by one. Removing a name that is not on the list SHALL leave the list unchanged.

#### Scenario: Remove a seeded rider
- **GIVEN** Amateure "Rund um Merken" lists Max H. and the participant count is 6
- **WHEN** the user removes Max H. from that race
- **THEN** Max H. is not on the start list
- **AND** the participant count is 5

### Requirement: Cancelled race rejects changes
Adding or removing a name on a cancelled race SHALL leave that start list unchanged. The race view SHALL show that the race is cancelled.

#### Scenario: Cancelled race rejects adds
- **GIVEN** "Rund in Rheinbach — cancelled" is on the Amateure calendar
- **AND** that start list is empty
- **WHEN** the user adds "Jonas B." to that race
- **THEN** the start list does not change
- **AND** the app shows that the race is cancelled

#### Scenario: Cancelled race rejects removals
- **GIVEN** "Rund in Rheinbach — cancelled" is on the Amateure calendar
- **WHEN** the user tries to remove a name from that race
- **THEN** the start list does not change
- **AND** the app shows that the race is cancelled

### Requirement: Edits survive a reload
An added or removed name SHALL still be on that race's start list after the page is reloaded, with the same participant count. Races and their cancelled state SHALL also still be listed.

#### Scenario: Reload keeps Leo K. on Merken
- **GIVEN** the user has added "Leo K." to Amateure "Rund um Merken" and the participant count is 7
- **WHEN** the user reloads that race
- **THEN** "Leo K." appears on the start list
- **AND** the participant count is 7
