# Tasks

## 1. UI SDK

- [x] 1.1 Add `@ui-sdk/react` and `@ui-sdk/core`. Verify `npm ls @ui-sdk/react @ui-sdk/core` shows both, and read the installed docs for Button, Input, Field, Password Input, and Segmented Control before using them.

## 2. Club paint for the parts

- [x] 2.1 In `app/globals.css`, style `[data-slot="button"]`, `[data-slot="input"]`, and `[data-slot="password-input-control"]` with `font: inherit`, `color: var(--ink)`, `background: var(--cream)`, and a 1px ink border. Style `[data-slot="segmented-control"]` as a row and `[data-slot="segmented-control-indicator"]` with accent `#ff4801`, positioned from `--segmented-control-indicator-top`, `left`, `width`, and `height`, hidden until `[data-visible]`. Keep the selected label ink `#1c1a14`. Leave the light tokens, the dark block, the header rule, and `.cancelled` as they are. Remove the generic `button, input` rule. Verify the shell CSS test still finds `#f5f1e8`, `#1c1a14`, `#2c5e7a`, `#ff4801`, and the dark hex values, and that the slot rules use `var(--cream)`, `var(--ink)`, and `var(--accent)`.

## 3. Header

- [x] 3.1 Replace Sign out with `Button` from `@ui-sdk/react/button` inside the existing sign-out form. Verify under Vitest that a signed-in header still shows Sign out as `data-slot="button"` and that the account name is unchanged.
- [x] 3.2 Replace the appearance radios with `SegmentedControl`, items, and indicator from `@ui-sdk/react/segmented-control`, still writing `startlist-appearance` and calling `applyStoredTheme`. Keep the names Light, Dark, and System. Verify under Vitest that System is selected before a choice, choosing Dark stores `dark` and sets `data-theme` to `dark`, choosing Light against a dark scheme sets `data-theme` to `light`, and a stored `dark` is selected on the next render. Point queries at the role the installed item exposes.

## 4. Sign in

- [x] 4.1 In `app/login-form.tsx`, use `Field`, `FieldLabel`, and `Input` for Sign-in name (`name="signInName"`) and `PasswordInput` plus `PasswordInputControl` for Password (`name="password"`). Use `Button` for Sign in. Do not add a password toggle. Verify the login form test still signs in with those fields, and that the inputs expose `data-slot="input"` and `data-slot="password-input"`.

## 5. Race and money forms

- [x] 5.1 In `app/race-view.tsx`, use `Input` for the rider name and the Startgeld amount, and `Button` for Add, Remove, and Request Startgeld. Keep the hidden `raceId` and rider `name` inputs native. Verify the race view test: adding a name on *Rund um Merken* still adds that rider, *Rund in Rheinbach* has no Add button and stays cancelled, and a Startgeld request still submits `amount`.
- [x] 5.2 Use `Button` for Import on the official list and Close on the Startgeld overview. Verify the official-list and Startgeld tests still import and close with those actions.

## 6. Slice gate

- [x] 6.1 Run `npm run lint`, `npm run typecheck`, and `npm test` and verify all three pass.

## Workflow follow-up

- Archive the change after review.
