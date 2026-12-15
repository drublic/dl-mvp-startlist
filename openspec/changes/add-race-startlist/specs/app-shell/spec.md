# Spec Delta

## REMOVED Requirements

### Requirement: Empty landing under the chrome
**Reason**: The season calendars replace the empty landing. That view now shows races, dates, and Meldeschluss.
**Migration**: Render the three category calendars from `category-calendar` under the existing header. Drop shell checks that require empty-state copy and that forbid the word Amateure.

### Requirement: Navigation stubs
**Reason**: Amateure, Elite-Amateure, and Frauen now have real calendars, so primary nav no longer stops at stubs.
**Migration**: Primary nav links to those three calendars. The account area stays a non-functional placeholder.

## ADDED Requirements

### Requirement: Category navigation
Primary navigation SHALL link to the Amateure, Elite-Amateure, and Frauen calendars. The header SHALL stay the shared sticky chrome (DSD wordmark, that navigation, and the account placeholder) on the landing view and on a race start list.

#### Scenario: Nav opens a category calendar
- **WHEN** the user activates Elite-Amateure in the primary navigation
- **THEN** the Elite-Amateure calendar is shown
- **AND** the DSD wordmark and the account placeholder are still in the header

#### Scenario: Race view keeps the same header
- **WHEN** the user opens a race start list
- **THEN** the same header is visible, including the DSD wordmark, the three category links, and the account placeholder
