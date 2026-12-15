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

### Requirement: Empty landing under the chrome
Under the shared header the app SHALL show a minimal empty state: an app title and/or short empty-state copy. The landing MUST NOT show calendars, race lists, rider lists, or Meldeschluss data in this change.

#### Scenario: Empty state without season data
- **WHEN** the user opens the app with no season data wired yet
- **THEN** they see the shell plus a title or short empty-state message and do not see calendars or start lists

### Requirement: Navigation stubs
Primary navigation entries that have no destination yet SHALL still appear in the header as stubs (visible controls that do not yet navigate to real feature pages).

#### Scenario: Stub nav is visible
- **WHEN** the user opens the app
- **THEN** primary nav entries are visible even if activating them does not open a real feature page yet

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
