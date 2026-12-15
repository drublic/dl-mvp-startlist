# Spec Delta

## ADDED Requirements

### Requirement: Club-styled actions
Every form action the user can press SHALL be a Vercel UI SDK button, marked `data-slot="button"`, set in Lato, and painted with the active club surface and ink. Light uses cream `#f5f1e8` and ink `#1c1a14`. Dark uses surface `#1c1a14` and text `#f5f1e8`. Submitting a button SHALL send the same form fields as the control it replaces. The appearance choice is specified separately.

#### Scenario: Sign out stays a club button
- **WHEN** a signed-in rider views the header in the light appearance
- **THEN** Sign out is a UI SDK button (`data-slot="button"`) whose styles use cream `#f5f1e8` and ink `#1c1a14`
- **AND** the label is still Sign out

#### Scenario: Sign out stays readable in the dark appearance
- **WHEN** a signed-in rider views the header in the dark appearance
- **THEN** Sign out is a UI SDK button whose styles use surface `#1c1a14` and text `#f5f1e8`
- **AND** the accent stays `#ff4801` on the header rule and the cancelled marker

#### Scenario: Add rider still submits the name
- **WHEN** the user types a name and presses Add on Amateure *Rund um Merken*
- **THEN** Add is a UI SDK button and the name field is a UI SDK text input
- **AND** the start list gains that rider

#### Scenario: A cancelled race still has no add action
- **WHEN** the user opens the cancelled race *Rund in Rheinbach*
- **THEN** the race stays listed as cancelled
- **AND** there is no Add button

### Requirement: Club-styled fields
Every visible text field and the password field SHALL be a Vercel UI SDK field, painted with the active club surface and ink, in Lato. A text field SHALL be marked `data-slot="input"`. The password field SHALL be the UI SDK password input. Each field SHALL keep its current label and submitted name.

#### Scenario: Sign in keeps its fields
- **WHEN** the user opens the sign-in view in the light appearance
- **THEN** the sign-in name is a UI SDK text input labelled Sign-in name
- **AND** the password is a UI SDK password input labelled Password
- **AND** both use cream `#f5f1e8` and ink `#1c1a14`

#### Scenario: Fields follow the dark appearance
- **WHEN** the user opens the sign-in view in the dark appearance
- **THEN** the sign-in name and password fields use surface `#1c1a14` and text `#f5f1e8`

#### Scenario: Startgeld amount keeps its name
- **WHEN** a rider who can ask for Startgeld on *Rund um Merken* enters an amount and presses Request Startgeld
- **THEN** the amount is a UI SDK text input and Request Startgeld is a UI SDK button
- **AND** the request is stored for that race and that amount

### Requirement: Appearance choice uses the club control
The header appearance choice SHALL be a Vercel UI SDK segmented control, marked `data-slot="segmented-control"`, offering Light, Dark, and System, with exactly one selected. The selected item SHALL read on the accent `#ff4801`. Choosing a value SHALL apply that appearance as it does today, including after a refresh, and SHALL NOT change races or riders.

#### Scenario: One appearance is selected
- **WHEN** the user opens the app before choosing an appearance
- **THEN** the header shows a UI SDK segmented control with Light, Dark, and System
- **AND** System is the selected item

#### Scenario: Dark still wins when chosen
- **WHEN** the user chooses Dark on that control
- **THEN** the page uses the dark appearance
- **AND** Dark is the selected item after a refresh

#### Scenario: Choosing an appearance leaves the season alone
- **WHEN** the user chooses Dark on Amateure *Rund um Merken*
- **THEN** that race still lists its existing riders
