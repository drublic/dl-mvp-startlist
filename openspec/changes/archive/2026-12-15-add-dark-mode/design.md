# Design

## Context

See proposal.md for why. Today `app/globals.css` sets one palette on `:root` (`--accent`, `--ink`, `--link`, `--cream`) and the header, page, links, inputs, and `.cancelled` all read those variables. `app/layout.tsx` is a server layout with no appearance attribute. `SiteHeader` is a server component. The wordmark is the existing RGBA file `public/dsd-logo.png` (black strokes plus orange DSD). Season data stays in SQLite and is not part of this change. `add-club-login` also edits the header; this design does not depend on it.

## Goals / Non-Goals

**Goals:**

- One attribute on `<html>` drives light and dark for the shell, calendars, and start lists
- No flash of the wrong appearance on refresh
- Light hex values stay the current club tokens

**Non-Goals:**

- A second logo file, a per-rider row, or any write to SQLite
- Restyling race or calendar markup beyond the colours those screens already inherit

## Decisions

### 1. Swap the cream and ink roles; keep the accent

- **Choice:** Light stays `--cream: #f5f1e8`, `--ink: #1c1a14`, `--link: #2c5e7a`, `--accent: #ff4801`. Dark sets the page and header to `#1c1a14`, body text to `#f5f1e8`, links to `#9ec9e0`, and leaves `--accent` at `#ff4801`. Inputs and buttons inherit the active ink and cream.
- **Why:** The club pair already exists. Using ink as the dark surface and cream as the dark text keeps the brand without a new palette. `#2c5e7a` fails on `#1c1a14`, so the link token changes only in dark.
- **Alternatives:** A pure black page (further from the club ink). Leaving `#2c5e7a` in dark (unreadable).

### 2. `data-theme` on `<html>`, with System as the absence of a stored choice

- **Choice:** Resolved theme is `light` or `dark` on `document.documentElement.dataset.theme`. A stored choice is `light`, `dark`, or `system` under `localStorage` key `startlist-appearance`. No key means System. System resolves with `prefers-color-scheme` and follows changes to that media query. CSS selects `[data-theme="dark"]`.
- **Why:** One attribute covers every route, including the race page, because the header and the CSS variables are global. The spec forbids storing this in SQLite.
- **Alternatives:** A React context only (misses first paint and server HTML). A cookie (unneeded; this is not a per-user server preference).

### 3. Set the attribute before paint

- **Choice:** A tiny inline script in the root layout reads `startlist-appearance` and `prefers-color-scheme`, then sets `data-theme` before the body is shown. The header control is a client island that writes the same key and attribute.
- **Why:** A client effect after hydration flashes cream on a dark choice.
- **Alternatives:** `next-themes` (new dependency for three values).

### 4. Cream plate behind the existing wordmark in dark only

- **Choice:** In dark, the wordmark image sits on a cream `#f5f1e8` plate. The file stays `/dsd-logo.png`. No filter and no second asset.
- **Why:** The black strokes disappear on `#1c1a14`. A plate keeps the orange DSD and the black word readable. Light mode is unchanged, so the current cream header still shows the asset as it does now.
- **Alternatives:** `filter: invert` (also inverts the orange accent). A new light logo file (out of scope).

### 5. Header control without touching the account placeholder

- **Choice:** A radiogroup labelled Appearance, with Light, Dark, and System, in the sticky header beside the existing account placeholder. It does not replace "Not signed in".
- **Why:** RAC-14 asks for a header control. The account placeholder is a separate requirement, and login is a different change.
- **Alternatives:** A control inside the account text (couples this to login).

## Risks / Trade-offs

- [Inline script and the client control can drift] → Both call one shared resolver: stored value plus `prefers-color-scheme` in, `light` or `dark` out. Test that function.
- [Dark link `#9ec9e0` is not a published brand colour] → It is only the dark value of the existing link token. Light stays `#2c5e7a`.
- [Cream plate on the wordmark is a dark-header exception] → It is the smallest way to keep the current file readable. Light layout does not gain a plate.
- [`add-club-login` moves the account area] → The appearance control is its own header region, so the two changes can land in either order.

## Migration Plan

No data migration. Removing the attribute, the storage key, and the control returns the current cream page. Existing SQLite files are untouched.

## Open Questions

None.
