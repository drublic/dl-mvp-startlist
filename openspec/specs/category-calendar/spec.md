# category-calendar Specification

## Purpose

Shows the club season as three category calendars so a rider can see every race, its deadline, and whether it was cancelled, and can open that race’s start list.

## Requirements

### Requirement: Three category calendars
The landing view SHALL show a calendar for Amateure, Elite-Amateure, and Frauen. Primary navigation SHALL link to `/#amateure`, `/#elite-amateure`, and `/#frauen`. Activating a link SHALL open the landing view with that calendar in view. All three calendars SHALL remain on that view.

#### Scenario: All three calendars are on the landing view
- **WHEN** the user opens the app
- **THEN** the landing view shows calendars titled Amateure, Elite-Amateure, and Frauen
- **AND** primary navigation links to `/#amateure`, `/#elite-amateure`, and `/#frauen`

#### Scenario: Navigation reaches a category
- **WHEN** the user activates Frauen in the primary navigation
- **THEN** the landing view is shown at `/#frauen`
- **AND** the Frauen calendar is in view
- **AND** the Amateure and Elite-Amateure calendars are still on that view

### Requirement: Race row fields
Each calendar race SHALL show its name, weekday, and date as seeded. When the seed has a Meldeschluss, the race SHALL show that deadline as a date. Meldeschluss SHALL NOT be presented as an entry-form link. A race with no Meldeschluss SHALL still be listed, without an invented deadline.

#### Scenario: Merken shows its deadline
- **WHEN** the user views the Amateure calendar
- **THEN** "Rund um Merken" shows weekday Sonntag, date 29.03., and Meldeschluss 25.03.

#### Scenario: A race with no deadline stays listed
- **WHEN** the user views the Amateure calendar
- **THEN** "Rund um die Kö (Düsseldorf)" is listed
- **AND** it does not show a Meldeschluss date

### Requirement: Calendar row opens its start list
Each race row SHALL link to the start list for that race in that category.

#### Scenario: Merken row opens its names
- **WHEN** the user activates Amateure "Rund um Merken" on the calendar
- **THEN** that race’s start list opens
- **AND** the participant count is 6

### Requirement: Seeded season inventory
On first load, before any rider is added or removed, each category SHALL contain exactly the races in the scenarios below, in that order, with those weekdays, dates, deadlines, cancelled flags, and names. Notes and Stichtag rows SHALL NOT appear as races. A shared title in two categories SHALL be two races.

#### Scenario: Amateure seed order
- **WHEN** the user opens the Amateure calendar before any rider is added or removed
- **THEN** it lists these races in order: "12. Herforder Frühjahrspreis" (Sonntag, 15.03., Meldeschluss 08.03., Jonas B., Tim R.); "Werne Frühjahrs Cup" (Samstag, 21.03., Meldeschluss 16.03., Paul W.); "Olfener Frühjahrs Cup" (Sonntag, 22.03., Meldeschluss 16.03., Erik S.); "Rund um Merken" (Sonntag, 29.03., Meldeschluss 25.03., Jonas B., Tim R., Paul W., Alex M., Erik S., Max H.); "Großer Osterpreis von Ahrweiler" (Montag, 06.04., Meldeschluss 03.04., Jonas B., Paul W., Max H.); "Rund in Fischeln" (Sonntag, 26.04., Meldeschluss 24.04., Jonas B., Tim R., Alex M., Erik S., Paul W.); "75. Rund in Refrath" (Donnerstag, 14.05., Meldeschluss 10.05., Jonas B., Tim R., Alex M., Max H.); "Rund in Rheinbach — cancelled" (Sonntag, 28.06., no Meldeschluss, no names, cancelled); "Rund um die Kö (Düsseldorf)" (Sonntag, 09.08., no Meldeschluss, Jonas B., Paul W., Erik S., Max H.); "Poller Wiesen Crit Köln" (Sonntag, 20.09., no Meldeschluss, Jonas B., Tim R., Alex M., Paul W., Erik S.)
- **AND** no row is a Stichtag or a notes line

#### Scenario: Elite-Amateure seed order
- **WHEN** the user opens the Elite-Amateure calendar before any rider is added or removed
- **THEN** it lists these races in order: "12. Herforder Frühjahrspreis" (Sonntag, 15.03., Meldeschluss 08.03., no names); "Rund um Merken" (Sonntag, 29.03., Meldeschluss 25.03., Alex M.); "75. Rund in Refrath" (Donnerstag, 14.05., Meldeschluss 10.05., Alex M., Ben F.); "Rund um die Kö (Düsseldorf)" (Sonntag, 09.08., no Meldeschluss, no names)

#### Scenario: Frauen seed order
- **WHEN** the user opens the Frauen calendar before any rider is added or removed
- **THEN** it lists these races in order: "12. Herforder Frühjahrspreis (Frauen)" (Sonntag, 15.03., Meldeschluss 08.03., Lea K., Mira S.); "Werne Frühjahrs Cup (Frauen)" (Samstag, 21.03., Meldeschluss 16.03., Nora H.); "Rund um Merken (Frauen)" (Sonntag, 29.03., Meldeschluss 25.03., Lea K., Mira S., Nora H., Sara W.); "Großer Osterpreis von Ahrweiler (Frauen)" (Montag, 06.04., Meldeschluss 03.04., Lea K., Nora H., Anna P.); "75. Rund in Refrath (Frauen)" (Donnerstag, 14.05., Meldeschluss 10.05., Lea K., Mira S., Sara W.); "Rund in Rheinbach (Frauen) — cancelled" (Sonntag, 28.06., no Meldeschluss, no names, cancelled); "Rund um die Kö Düsseldorf (Frauen)" (Sonntag, 09.08., no Meldeschluss, Lea K., Nora H., Mira S., Anna P.); "Poller Wiesen Crit Köln (Frauen)" (Sonntag, 20.09., no Meldeschluss, Mira S., Sara W., Anna P.)

### Requirement: Cancelled races stay listed
A race seeded as cancelled SHALL remain on its calendar and SHALL be shown as cancelled.

#### Scenario: Rheinbach stays on the Amateur calendar
- **WHEN** the user views the Amateure calendar
- **THEN** "Rund in Rheinbach — cancelled" is listed
- **AND** the app shows that the race is cancelled

#### Scenario: Frauen Rheinbach stays listed
- **WHEN** the user views the Frauen calendar
- **THEN** "Rund in Rheinbach (Frauen) — cancelled" is listed
- **AND** the app shows that the race is cancelled

### Requirement: Category-calendar scenarios run under Vitest
Category-calendar scenarios for this capability SHALL be automated tests that run under Vitest through the project test script.

#### Scenario: Test runner is Vitest
- **WHEN** the category-calendar scenarios are executed
- **THEN** they run under Vitest via the project test script
