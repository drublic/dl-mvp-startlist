# club-login Specification

## Purpose

Keeps the season behind a club session so a rider and an admin are different people, and only the admin can open the reimbursement overview.

## Requirements

### Requirement: Two hardcoded club accounts
The app SHALL accept exactly two accounts. Sign-in name `leo` with password `leo` SHALL start a rider session for Leo K. Sign-in name `admin` with password `admin` SHALL start an admin session for Club admin. Any other sign-in name or password SHALL NOT start a session.

#### Scenario: Rider signs in
- **WHEN** the user submits sign-in name `leo` and password `leo` on the login screen
- **THEN** the session is rider Leo K.
- **AND** the landing calendars are shown

#### Scenario: Admin signs in
- **WHEN** the user submits sign-in name `admin` and password `admin` on the login screen
- **THEN** the session is admin Club admin
- **AND** the landing calendars are shown

#### Scenario: Wrong password stays signed out
- **WHEN** the user submits sign-in name `leo` and password `rider`
- **THEN** the login screen is shown
- **AND** the page does not show "Rund um Merken"
- **AND** reloading still shows the login screen

### Requirement: Season data requires a session
A signed-out request for the landing view, a race start list, or an add or remove of a rider SHALL NOT show or change season data. That request SHALL show the login screen.

#### Scenario: Signed-out landing hides races
- **WHEN** a signed-out user opens the landing view
- **THEN** the login screen is shown
- **AND** the page does not show "Rund um Merken"

#### Scenario: Signed-out race URL hides the start list
- **WHEN** a signed-out user opens Amateure "Rund um Merken"
- **THEN** the login screen is shown
- **AND** the page does not show "Jonas B."

#### Scenario: Signed-out add does not write
- **GIVEN** Amateure "Rund um Merken" has 6 riders and does not list Leo K.
- **WHEN** a signed-out caller adds "Leo K." to that race
- **THEN** the start list still has 6 riders
- **AND** Leo K. is not on it

### Requirement: Session survives refresh
After a successful sign-in, reloading the app SHALL keep the same member signed in until they sign out. Sign-out SHALL end the session. A reload after sign-out SHALL show the login screen.

#### Scenario: Refresh keeps Leo K.
- **GIVEN** the user is signed in as Leo K.
- **WHEN** the user reloads the landing view
- **THEN** the account area shows Leo K.
- **AND** the landing calendars are shown

#### Scenario: Sign-out then refresh
- **GIVEN** the user is signed in as Leo K.
- **WHEN** the user signs out
- **THEN** the login screen is shown
- **WHEN** the user reloads
- **THEN** the login screen is shown
- **AND** the page does not show "Rund um Merken"

### Requirement: Both roles use start lists
A signed-in rider and a signed-in admin SHALL open the landing calendars and a race start list. On a race that is still on, both SHALL add and remove riders under the existing start-list rules.

#### Scenario: Rider adds a name
- **GIVEN** the user is signed in as Leo K.
- **AND** Amateure "Rund um Merken" has 6 riders
- **WHEN** the user adds "Mia F." to that race
- **THEN** "Mia F." appears on the start list
- **AND** the participant count is 7

#### Scenario: Admin removes a name
- **GIVEN** the user is signed in as Club admin
- **AND** Amateure "Rund um Merken" lists Max H.
- **WHEN** the admin removes Max H.
- **THEN** Max H. is not on that start list

### Requirement: Admin-only reimbursement overview
A signed-in admin SHALL open the reimbursement overview at `/reimbursement`. That overview SHALL list no reimbursement requests. A signed-in rider who opens `/reimbursement` SHALL NOT see the overview. A signed-out user who opens `/reimbursement` SHALL see the login screen.

#### Scenario: Admin opens an empty overview
- **GIVEN** the user is signed in as Club admin
- **WHEN** the admin opens `/reimbursement`
- **THEN** the Startgeld overview is shown
- **AND** it lists no rider, race, or amount

#### Scenario: Rider is refused
- **GIVEN** the user is signed in as Leo K.
- **WHEN** the rider opens `/reimbursement`
- **THEN** the Startgeld overview is not shown
- **AND** the landing calendars are shown

#### Scenario: Signed-out overview redirects to login
- **WHEN** a signed-out user opens `/reimbursement`
- **THEN** the login screen is shown
- **AND** the page does not show the Startgeld overview

### Requirement: Signed-in user skips the login screen
A signed-in user who opens the login screen SHALL see the landing calendars instead.

#### Scenario: Leo K. opens login again
- **GIVEN** the user is signed in as Leo K.
- **WHEN** the user opens the login screen
- **THEN** the landing calendars are shown

### Requirement: Login scenarios run under Vitest
Login scenarios for this capability SHALL be automated tests that run under Vitest through the project test script.

#### Scenario: Test runner is Vitest
- **WHEN** the login scenarios are executed
- **THEN** they run under Vitest via the project test script
