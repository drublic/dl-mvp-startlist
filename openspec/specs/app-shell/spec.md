# app-shell Specification

## Purpose

Defines Startlist’s shared club chrome so every page sits under one sticky header with the DSD look.

## Requirements

### Requirement: Sticky club header
The app SHALL show a sticky header on the landing view that remains visible while page content scrolls beneath it. The header MUST include the DSD wordmark, primary navigation, and an account area. The same header chrome MUST be the shared shell for future pages (not rebuilt per page).

#### Scenario: Header stays while content scrolls
- **GIVEN** a signed-in user has the landing view open with content taller than the viewport
- **WHEN** the user scrolls the page
- **THEN** the header stays fixed at the top and content moves under it

#### Scenario: Header regions present
- **GIVEN** the user is signed in as Leo K.
- **WHEN** the user opens the landing view
- **THEN** the header shows the DSD wordmark, at least one primary nav control, and an account area that shows Leo K.

### Requirement: Club visual identity
The app SHALL use the club brand tokens in both appearances: accent `#ff4801`, Bricolage Grotesque headings, Lato body, and the DSD wordmark from the app’s public files. Light uses cream `#f5f1e8`, ink `#1c1a14`, and links `#2c5e7a`. Dark uses a dark page and header, light body text, and a readable link colour. On a dark header the wordmark MUST still read as DSD.

#### Scenario: Brand colours and type on first paint
- **WHEN** the user opens the landing view in the light appearance
- **THEN** headings use Bricolage Grotesque, body text uses Lato, and the page and header use cream `#f5f1e8`, ink `#1c1a14`, accent `#ff4801`, and links `#2c5e7a`

#### Scenario: Dark appearance on the landing view
- **WHEN** the user opens the landing view in the dark appearance
- **THEN** the page and the sticky header are dark, body text is light, the accent is `#ff4801`, links are readable on that background, and headings and body keep Bricolage Grotesque and Lato

#### Scenario: Dark appearance on a race start list
- **WHEN** the user opens Amateure *Rund um Merken* in the dark appearance
- **THEN** the start list page and header are dark, the rider names are light, and the add and remove controls are usable on that background
- **AND** the accent is `#ff4801`

#### Scenario: Cancelled marker stays on the accent
- **WHEN** the user opens the cancelled race *Rund in Rheinbach* in the dark appearance
- **THEN** the race stays listed as cancelled and the cancelled marker uses accent `#ff4801`

#### Scenario: Wordmark is the club asset
- **WHEN** the user views the header in either appearance
- **THEN** the brand mark is the DSD wordmark image (not a text-only substitute or unrelated logo)

#### Scenario: Wordmark reads on a dark header
- **WHEN** the user views the header in the dark appearance
- **THEN** the wordmark still reads as DSD

### Requirement: Appearance choice
The sticky header SHALL offer Light, Dark, and System. Until the user chooses, the app SHALL follow the operating system colour scheme. The chosen appearance SHALL apply on the landing view and on a race start list. The signed-in account area SHALL remain.

#### Scenario: System until the user chooses
- **GIVEN** the user has not chosen an appearance
- **WHEN** the operating system colour scheme is dark and the user opens the landing view
- **THEN** the landing view uses the dark appearance
- **AND** the header still offers Light, Dark, and System

#### Scenario: User chooses light against a dark system
- **GIVEN** the operating system colour scheme is dark
- **WHEN** the user chooses Light
- **THEN** the landing view uses the light appearance

#### Scenario: The same choice on a start list
- **WHEN** the user chooses Dark and opens Amateure *Rund um Merken*
- **THEN** the start list uses the dark appearance
- **AND** the header still offers Light, Dark, and System

### Requirement: Appearance survives refresh
A chosen appearance SHALL still be in effect after a browser refresh. The choice MUST NOT be stored in the season database, and choosing an appearance MUST NOT change races or riders.

#### Scenario: Dark survives refresh
- **WHEN** the user chooses Dark, opens Amateure *Rund um Merken*, and refreshes
- **THEN** the start list is still in the dark appearance

#### Scenario: Season data stays put
- **WHEN** the user chooses Dark on Amateure *Rund um Merken*
- **THEN** that race still lists its existing riders and the participant count is unchanged

### Requirement: Category navigation
Primary navigation SHALL link to `/#amateure`, `/#elite-amateure`, and `/#frauen`. Those links SHALL be present on the landing view and on a race start list. Activating one SHALL open the landing view with that calendar in view. The other two calendars SHALL remain on that landing view. The header SHALL stay the shared sticky chrome (DSD wordmark, that navigation, and the signed-in account area) on both views.

#### Scenario: Nav from a race page opens the landing calendar
- **GIVEN** the user is signed in as Leo K.
- **WHEN** the user activates Elite-Amateure in the primary navigation on a race start list
- **THEN** the landing view is shown at `/#elite-amateure`
- **AND** the Elite-Amateure calendar is in view
- **AND** the Amateure and Frauen calendars are still on that view
- **AND** the DSD wordmark is still in the header
- **AND** the account area shows Leo K.

#### Scenario: Race view keeps the same header
- **GIVEN** the user is signed in as Leo K.
- **WHEN** the user opens a race start list
- **THEN** the same header is visible, including the DSD wordmark, links to `/#amateure`, `/#elite-amateure`, and `/#frauen`, and an account area that shows Leo K.

### Requirement: Signed-in account
On the landing view and on a race start list, the header account area SHALL show the signed-in member's display name and a sign-out control.

#### Scenario: Account area names the member
- **GIVEN** the user is signed in as Club admin
- **WHEN** the user opens the landing view
- **THEN** the account area shows Club admin
- **AND** a sign-out control is available

### Requirement: Shell scenarios run under Vitest
Shell scenarios for this capability SHALL be automated tests that run under Vitest through the project test script.

#### Scenario: Test runner is Vitest
- **WHEN** the shell scenarios are executed
- **THEN** they run under Vitest via the project test script
