# Design

## Context

See proposal.md for why. The running app paints club tokens in `app/globals.css` (`--cream`, `--ink`, `--link`, `--accent`) and flips them under `[data-theme="dark"]`. Headings are Bricolage Grotesque and body is Lato from `next/font` in `app/layout.tsx`. Visible controls are native `<button>`, `<input>`, and appearance radios in `app/appearance-control.tsx`. Forms post through server actions and keep their field names (`name`, `signInName`, `password`, `amount`, `raceId`, hidden ids). UI SDK (`@ui-sdk/react` plus peer `@ui-sdk/core`, beta from vercel-labs/ui) ships unstyled parts. Each part is imported from its own entry and styled by `data-slot`. There is no root import from `@ui-sdk/react`.

The main `app-shell` spec still describes a light-only page and an account placeholder. Dark appearance and sign-in are already in the app and in unarchived changes. This design restyles controls only.

## Goals / Non-Goals

**Goals:**

- Form actions, text fields, the password field, and the appearance choice are UI SDK parts styled from the existing CSS variables
- Server-action forms keep their current `name`s and still submit

**Non-Goals:**

- Adopting `@ui-sdk/core/web.css` or Tailwind as the look
- A show/hide password control, a new button colour, or a layout pass on calendars and race rows

## Decisions

### Install both packages and style parts ourselves

Install `@ui-sdk/react` and `@ui-sdk/core`. After install, follow the component pages shipped in the package docs rather than memory: Button, Input, Field, Password Input, Segmented Control. Paint parts in `app/globals.css` with the existing variables so light and dark stay one palette.

- `[data-slot="button"]`, `[data-slot="input"]`, and `[data-slot="password-input-control"]` use `font: inherit`, `color: var(--ink)`, `background: var(--cream)`, and a `1px` ink border
- `[data-slot="segmented-control-indicator"]` uses accent `#ff4801`. The selected label stays ink `#1c1a14` so it reads on that orange in both appearances. Position the indicator with the CSS variables the part sets (`--segmented-control-indicator-top`, `left`, `width`, `height`) and hide it until `[data-visible]`
- **Alternatives:** Import `web.css` and override its tokens. That brings a second default look and fights the club type. Rejected. Keep native controls and only recolour them. That misses the UI SDK acceptance. Rejected.

### Map each current control onto one part

| Today | Part | Entry |
| --- | --- | --- |
| Submit and action buttons (Sign in, Sign out, Add, Remove, Request Startgeld, Close, Import) | `Button` | `@ui-sdk/react/button` |
| Text fields (rider name, amount, sign-in name, and any other visible text input) | `Field` + `FieldLabel` + `Input` | `@ui-sdk/react/field`, `@ui-sdk/react/input` |
| Password | `Field` + `PasswordInput` + `PasswordInputControl` | `@ui-sdk/react/password-input` |
| Light / Dark / System | `SegmentedControl` + item + indicator | `@ui-sdk/react/segmented-control` |

Leave hidden inputs native. Leave `<form action={...}>` as it is. Put `name` on the field the installed docs say participates in `FormData` (`signInName`, `password`, `name`, `amount`). Set the button so it still submits that form (the installed Button’s submit type, not a client `onClick`).

Omit `PasswordInputToggle`. The current password field has no reveal control, and a toggle would be a visible button that is not `data-slot="button"`.

The appearance control stays a client component. It keeps `startlist-appearance`, `applyStoredTheme`, and the system-scheme listener. Items keep the accessible names Light, Dark, and System, with one selected. If the installed item exposes `radio`, existing queries can stay; if it does not, point the shell tests at the role the part actually exposes.

Server components may render these parts. A part that is a client module is imported as a client boundary. Do not mark a whole page `"use client"` just to host a button.

- **Alternatives:** Radio group for appearance, matching today’s control. The ticket asks for UI SDK components styled as the club control, and a segmented control is the part made for three mutually exclusive settings. Rejected the radio group for this change.

### Do not restyle the chrome

Keep `.site-header`, the wordmark plate, nav links, `.cancelled`, and the page measure. Drop the generic `button, input` rule once every visible control has a `data-slot` rule, so a leftover native control cannot silently keep a second look.

## Risks / Trade-offs

- [UI SDK is beta and the part API can move] → Pin the installed versions. Read the docs in the installed package before writing each part. Do not copy examples that pull in `lucide-react`.
- [Appearance tests query `role="radio"`] → Update those queries to the segmented item’s role. Keep the storage key, the three names, and the theme assertions.
- [A form action stops submitting because the button or field is not a native participant] → Cover Sign in, Add on *Rund um Merken*, and Request Startgeld in the existing Vitest form tests, asserting the same `FormData` names.
- [Dark mode and login specs are not archived into `openspec/specs` yet] → Do not edit those change folders. Style against the tokens and session header that are already in the app.

## Migration Plan

Local only. Adding the dependencies and swapping controls needs no data migration. Rollback is reverting the commit; SQLite is untouched.

## Open Questions

None.
