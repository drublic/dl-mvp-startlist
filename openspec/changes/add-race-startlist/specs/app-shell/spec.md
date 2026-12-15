# Spec Delta

## REMOVED Requirements

### Requirement: Empty landing under the chrome
**Reason**: The season calendars replace the empty landing. That view now shows races, dates, and Meldeschluss.
**Migration**: Render the three category calendars from `category-calendar` under the existing header. Drop shell checks that require empty-state copy and that forbid the word Amateure.

### Requirement: Navigation stubs
**Reason**: Amateure, Elite-Amateure, and Frauen now have real calendars, so primary nav no longer stops at stubs.
**Migration**: Primary nav links to `/#amateure`, `/#elite-amateure`, and `/#frauen` on the landing view. The account area stays a non-functional placeholder.

## ADDED Requirements

### Requirement: Category navigation
Primary navigation SHALL link to `/#amateure`, `/#elite-amateure`, and `/#frauen`. Those links SHALL be present on the landing view and on a race start list. Activating one SHALL open the landing view with that calendar in view. The other two calendars SHALL remain on that landing view. The header SHALL stay the shared sticky chrome (DSD wordmark, that navigation, and the account placeholder) on both views.

#### Scenario: Nav from a race page opens the landing calendar
- **WHEN** the user activates Elite-Amateure in the primary navigation on a race start list
- **THEN** the landing view is shown at `/#elite-amateure`
- **AND** the Elite-Amateure calendar is in view
- **AND** the Amateure and Frauen calendars are still on that view
- **AND** the DSD wordmark and the account placeholder are still in the header

#### Scenario: Race view keeps the same header
- **WHEN** the user opens a race start list
- **THEN** the same header is visible, including the DSD wordmark, links to `/#amateure`, `/#elite-amateure`, and `/#frauen`, and the account placeholder
