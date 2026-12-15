# Proposal

## Why

Startlist already uses the DSD club identity (cream, ink, accent, link blue, Bricolage Grotesque, Lato, the wordmark), but every action is a plain browser button or field. Those controls do not share one component set, and nothing requires them to keep the club colours in both appearances. This is [RAC-20](https://linear.app/raceplanner/issue/RAC-20/align-styling-with-ci-and-vercel-ui-sdk-components).

## What Changes

- Visible actions and text fields use components from Vercel’s UI SDK (`@ui-sdk/react` with `@ui-sdk/core`): buttons, text inputs, the password field, and the Light / Dark / System choice
- Those components are styled with the existing club tokens. Light stays cream `#f5f1e8`, ink `#1c1a14`, accent `#ff4801`, links `#2c5e7a`. Dark stays the appearance already in the app: dark page and header `#1c1a14`, light text `#f5f1e8`, links `#9ec9e0`, accent `#ff4801`
- Headings stay Bricolage Grotesque, body stays Lato, and the wordmark stays `/dsd-logo.png`
- The same controls still submit the current forms. Field names, server actions, and who can do what do not change
- Out of scope: a new palette, a new logo, Tailwind, restyling calendars and race rows into a different layout, and any change to login, Startgeld, import, or appearance rules

## Capabilities

### New Capabilities

- None

### Modified Capabilities

- `app-shell`: Club visual identity gains a requirement that visible buttons, text fields, the password field, and the appearance choice are UI SDK components painted with the club tokens in both appearances

## Impact

- New dependencies: `@ui-sdk/react` and `@ui-sdk/core`. The app stays on React 19
- Forms in the header, sign-in, race start list, Startgeld, and official-race import swap their visible controls. Hidden fields and form actions stay
- Shell and form tests keep asserting the same labels and outcomes, and gain a check that those controls come from the UI SDK and use the club colours
- Assumption: “CI” means the club identity in `docs/startlist-shell.md` and the dark tokens already shipped, not a new brand guide
- Assumption: `add-dark-mode` and `add-club-login` stay as implemented. This change does not rewrite their specs; it only restyles the controls those flows already show
