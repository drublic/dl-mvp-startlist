# Proposal

## Why

Startlist paints the page and the sticky header cream (`#f5f1e8`) with no way to follow the system appearance or switch to a dark page. Evening use of the calendars and start lists stays on that light club background. This is [RAC-14](https://linear.app/raceplanner/issue/RAC-14/add-a-dark-mode-for-the-tool).

## What Changes

- A header control offers Light, Dark, and System. Until the user chooses, the app follows the OS colour scheme
- The choice survives a browser refresh in browser storage. It is not written to the season SQLite database
- Light keeps the current club look: cream `#f5f1e8`, ink `#1c1a14`, accent `#ff4801`, links `#2c5e7a`, Bricolage Grotesque headings, Lato body, and the existing DSD wordmark
- Dark uses a dark page and header, light body text, the same accent `#ff4801`, and a link colour that stays readable. The same appearance covers the landing calendars and a race start list, including race rows, rider names, add/remove controls, and the Cancelled marker
- The wordmark stays `/dsd-logo.png`. On a dark header it still reads as DSD
- Out of scope: a new logo, a light-mode redesign, new brand colours, storing the theme per rider, tying it to login, Startgeld, auth, and hosting

## Capabilities

### New Capabilities

- None

### Modified Capabilities

- `app-shell`: Club visual identity gains a light and a dark appearance, plus a header control whose choice survives refresh. Category navigation, the account placeholder, and season data stay as they are

## Impact

- Root layout and `app/globals.css` gain an appearance mode. The header gains the Light / Dark / System control. Race and calendar markup keep their current structure and pick up the active colours
- The shell test that asserts the four club hex values still passes for light mode, and gains a dark-mode case. Season reads and writes are unchanged
- Assumption: the control lives in the sticky header and does not replace the account placeholder. `add-club-login` also edits that header; this change does not assume that login change is merged
- Assumption: dark surface and link colours are new tokens chosen for contrast. Accent stays `#ff4801`. Exact dark hex values are a design choice, not a new brand
