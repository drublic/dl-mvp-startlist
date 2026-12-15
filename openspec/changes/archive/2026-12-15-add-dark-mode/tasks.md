# Tasks

## 1. Appearance resolver

- [x] 1.1 Add a shared resolver for stored choice `light`, `dark`, or `system` (missing or unknown counts as `system`) plus `prefers-color-scheme`, returning `light` or `dark`. Use storage key `startlist-appearance`. Verify under Vitest: no choice and a dark scheme returns `dark`; no choice and a light scheme returns `light`; stored `light` against a dark scheme returns `light`; stored `dark` returns `dark`; stored `system` follows the scheme; a bad stored value follows the scheme.

## 2. Palette

- [x] 2.1 Keep the light tokens on `:root` (`#f5f1e8`, `#1c1a14`, `#2c5e7a`, `#ff4801`, Bricolage, Lato). Under `[data-theme="dark"]`, set the page and `.site-header` to `#1c1a14`, body text to `#f5f1e8`, links to `#9ec9e0`, and leave `--accent` at `#ff4801`. Inputs and buttons use the active ink. `.cancelled` keeps `var(--accent)`. In dark only, put the wordmark on a cream `#f5f1e8` plate and keep `src` `/dsd-logo.png`. Verify in the shell CSS test that light still contains the four club hex values, and that the dark block contains `#1c1a14`, `#f5f1e8`, `#9ec9e0`, and `#ff4801`.

## 3. Header control and first paint

- [x] 3.1 Add an Appearance radiogroup in the sticky header with Light, Dark, and System, beside the account placeholder. Choosing a value writes `startlist-appearance` and sets `document.documentElement.dataset.theme` through the resolver. Listen for `prefers-color-scheme` changes while the choice is System. Verify under Vitest that the landing header shows the three options and "Not signed in", choosing Dark sets `data-theme` to `dark` and stores `dark`, and choosing Light while the scheme is dark sets `data-theme` to `light`.
- [x] 3.2 Run the same resolver from an inline script in the root layout before the body is shown, so a stored Dark choice does not paint cream first. Verify the layout source includes that script and the key `startlist-appearance`, and that a second render with `dark` already stored still shows the dark theme attribute.

## 4. Season screens

- [x] 4.1 Do not change race or calendar markup, and do not read or write SQLite from the appearance module. Verify under Vitest that opening the seeded Amateure start list for *Rund um Merken* still lists its riders with add and remove, that *Rund in Rheinbach* still shows Cancelled, and that the appearance module source does not reference the season database.

## 5. Slice gate

- [x] 5.1 Run `npm run lint`, `npm run typecheck`, and `npm test` and verify all three pass.

## Workflow follow-up

- Archive the change after review.
