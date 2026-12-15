# Spec Delta

## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Account placeholder
**Reason**: The account area is a real session. A non-functional "Not signed in" placeholder no longer matches the shell.
**Migration**: Show the signed-in display name and a sign-out control from `club-login`. Drop the shell check that requires the text "Not signed in" on an open landing page.

## ADDED Requirements

### Requirement: Signed-in account
On the landing view and on a race start list, the header account area SHALL show the signed-in member's display name and a sign-out control.

#### Scenario: Account area names the member
- **GIVEN** the user is signed in as Club admin
- **WHEN** the user opens the landing view
- **THEN** the account area shows Club admin
- **AND** a sign-out control is available
