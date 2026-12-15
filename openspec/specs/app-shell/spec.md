# app-shell Specification

## Purpose

Defines Startlist’s shared club chrome and empty landing surface so every later page sits under one sticky header with the DSD look.

## Requirements

### Requirement: Sticky club header
The app SHALL show a sticky header on the landing view that remains visible while page content scrolls beneath it. The header MUST include the DSD wordmark, primary navigation, and an account area. The same header chrome MUST be the shared shell for future pages (not rebuilt per page).

#### Scenario: Header stays while content scrolls
- **GIVEN** the landing view is open with content taller than the viewport
- **WHEN** the user scrolls the page
- **THEN** the header stays fixed at the top and content moves under it

#### Scenario: Header regions present
- **WHEN** the user opens the app
- **THEN** the header shows the DSD wordmark, at least one primary nav control, and an account placeholder area

### Requirement: Club visual identity
The app SHALL use the club brand tokens: cream background `#f5f1e8`, ink `#1c1a14`, accent `#ff4801`, links `#2c5e7a`, Bricolage Grotesque for headings, Lato for body text, and the DSD wordmark asset served from the app’s public static files.

#### Scenario: Brand colours and type on first paint
- **WHEN** the user opens the landing view
- **THEN** headings use Bricolage Grotesque, body text uses Lato, and the page uses the cream, ink, accent, and link colours above

#### Scenario: Wordmark is the club asset
- **WHEN** the user views the header
- **THEN** the brand mark is the DSD wordmark image (not a text-only substitute or unrelated logo)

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

### Requirement: Account placeholder
The header account area SHALL reserve space for signed-in identity and account actions. Real authentication is out of scope; a non-functional placeholder is sufficient.

#### Scenario: Account area without login
- **WHEN** the user opens the app
- **THEN** the header shows an account placeholder and does not require sign-in to view the shell

### Requirement: Shell scenarios run under Vitest
Shell scenarios for this capability SHALL be automated tests that run under Vitest through the project test script.

#### Scenario: Test runner is Vitest
- **WHEN** the shell scenarios are executed
- **THEN** they run under Vitest via the project test script
