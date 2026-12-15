# startgeld Specification

## Purpose

Lets a rider ask the club to reimburse the entry fee for a race they were on, and lets an admin see every request and which ones are still open.

## Requirements

### Requirement: Rider requests Startgeld for a race they are on
A signed-in rider SHALL submit a Startgeld request for a race that is not cancelled only when their display name is on that race's start list. The request SHALL record that rider name, the race's category and name, an amount greater than zero in euros, and the status open. An amount of zero, a negative amount, or a non-numeric amount SHALL NOT be stored. The start list and its participant count SHALL stay unchanged.

#### Scenario: Leo K. requests 15,00 € for Merken
- **GIVEN** the user is signed in as Leo K.
- **AND** Leo K. has been added to Amateure "Rund um Merken"
- **AND** that start list has 7 riders
- **WHEN** Leo K. requests 15,00 € for that race
- **THEN** his Startgeld list shows Amateure "Rund um Merken", 15,00 €, and open
- **AND** the participant count stays 7

#### Scenario: A rider who is not on the race is refused
- **GIVEN** the user is signed in as Leo K.
- **AND** Amateure "Rund um Merken" does not list Leo K.
- **WHEN** Leo K. requests 15,00 € for that race
- **THEN** no Startgeld request is stored
- **AND** his Startgeld list does not show "Rund um Merken"

#### Scenario: A zero amount is refused
- **GIVEN** the user is signed in as Leo K.
- **AND** Leo K. is on Amateure "Rund um Merken"
- **WHEN** Leo K. requests 0 for that race
- **THEN** no Startgeld request is stored

#### Scenario: A signed-out request does not write
- **GIVEN** Leo K. is on Amateure "Rund um Merken"
- **WHEN** a signed-out caller requests 15,00 € for that race
- **THEN** no Startgeld request is stored

### Requirement: Cancelled race cannot be requested
A Startgeld request for a cancelled race SHALL be refused and SHALL NOT be stored, including when the rider's name is already on that start list. The race SHALL stay listed as cancelled.

#### Scenario: A cancelled race with the rider on it is refused
- **GIVEN** the user is signed in as Leo K.
- **AND** a cancelled race lists Leo K. (a fixture, not the seeded empty Rheinbach list)
- **WHEN** Leo K. requests 15,00 € for that race
- **THEN** no Startgeld request is stored
- **AND** the app shows that the race is cancelled

### Requirement: One request per rider per race
A rider SHALL have at most one Startgeld request for a given race. A later request by that rider for that same race SHALL be refused, and the stored amount and status SHALL stay as they were. A race with the same title in another category SHALL count as a different race.

#### Scenario: A second Merken request is refused
- **GIVEN** Leo K. has an open Startgeld request of 15,00 € for Amateure "Rund um Merken"
- **WHEN** Leo K. requests 20,00 € for that same race
- **THEN** the stored request is still 15,00 € and open
- **AND** Leo K. has one request for that race

#### Scenario: Elite Merken is a different race
- **GIVEN** Leo K. has an open Startgeld request for Amateure "Rund um Merken"
- **AND** Leo K. is on Elite-Amateure "Rund um Merken"
- **WHEN** Leo K. requests 15,00 € for Elite-Amateure "Rund um Merken"
- **THEN** Leo K. has a request for each of those two races

### Requirement: Rider sees only their own requests
A signed-in rider SHALL see each of their own Startgeld requests with the race, the amount, and open or closed. They SHALL NOT see another rider's requests.

#### Scenario: Leo K. does not see Jonas B.
- **GIVEN** the user is signed in as Leo K.
- **AND** Leo K. has an open Startgeld request of 15,00 € for Amateure "Rund um Merken"
- **AND** Jonas B. has an open Startgeld request of 12,00 € for that same race
- **WHEN** Leo K. opens his Startgeld list
- **THEN** the list shows 15,00 € for "Rund um Merken"
- **AND** the list does not show Jonas B.

### Requirement: Admin sees every request
A signed-in admin who opens `/reimbursement` SHALL see every Startgeld request, each with the rider name, the race name, the amount, and open or closed. When no request exists, that overview SHALL list no rider, race, or amount. A signed-in rider who opens `/reimbursement` SHALL NOT see the overview. A signed-out user who opens `/reimbursement` SHALL see the login screen.

#### Scenario: Admin sees Leo K. on Merken
- **GIVEN** Leo K. has an open Startgeld request of 15,00 € for Amateure "Rund um Merken"
- **AND** the user is signed in as Club admin
- **WHEN** the admin opens `/reimbursement`
- **THEN** the overview shows Leo K., "Rund um Merken", 15,00 €, and open

#### Scenario: Overview is empty before any request
- **GIVEN** no Startgeld request is stored
- **AND** the user is signed in as Club admin
- **WHEN** the admin opens `/reimbursement`
- **THEN** the Startgeld overview is shown
- **AND** it lists no rider, race, or amount

#### Scenario: Rider is refused the overview
- **GIVEN** the user is signed in as Leo K.
- **AND** Leo K. has an open Startgeld request of 15,00 € for Amateure "Rund um Merken"
- **WHEN** the rider opens `/reimbursement`
- **THEN** the Startgeld overview is not shown
- **AND** the page does not show 15,00 €

### Requirement: Admin marks a request closed
A signed-in admin SHALL mark an open Startgeld request closed. The request SHALL remain listed. The admin overview and that rider's own list SHALL show it as closed. The admin SHALL NOT delete a request.

#### Scenario: Closing Leo K.'s request
- **GIVEN** Leo K. has an open Startgeld request of 15,00 € for Amateure "Rund um Merken"
- **AND** the user is signed in as Club admin
- **WHEN** the admin marks that request closed
- **THEN** the overview shows that request as closed
- **AND** Leo K.'s Startgeld list shows it as closed
- **AND** the request is still listed

### Requirement: A later removal keeps the request
Removing a rider from a start list SHALL NOT delete or change a Startgeld request already stored for that rider and race.

#### Scenario: Leo K. leaves Merken after requesting
- **GIVEN** Leo K. has an open Startgeld request of 15,00 € for Amateure "Rund um Merken"
- **WHEN** Leo K. is removed from that start list
- **THEN** the request is still stored as 15,00 € and open
- **AND** Leo K. is not on that start list

### Requirement: Requests survive a new process
Startgeld requests SHALL be stored in the SQLite database file on local disk. After the process that wrote a request exits, a new process that opens the same file SHALL show the same rider, race, amount, and status.

#### Scenario: A new process keeps Leo K.'s request
- **GIVEN** Leo K. has an open Startgeld request of 15,00 € for Amateure "Rund um Merken"
- **WHEN** a new process opens the same database file
- **THEN** that request is still 15,00 € and open

### Requirement: Startgeld scenarios run under Vitest
Startgeld scenarios for this capability SHALL be automated tests that run under Vitest through the project test script.

#### Scenario: Test runner is Vitest
- **WHEN** the Startgeld scenarios are executed
- **THEN** they run under Vitest via the project test script
