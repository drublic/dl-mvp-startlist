# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Appearance choice
The sticky header SHALL offer Light, Dark, and System. Until the user chooses, the app SHALL follow the operating system colour scheme. The chosen appearance SHALL apply on the landing view and on a race start list. The account placeholder SHALL remain.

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
