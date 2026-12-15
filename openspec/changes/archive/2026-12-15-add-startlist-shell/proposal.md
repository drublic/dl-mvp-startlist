# Proposal

## Why

The club runs the season in Excel — who rides which race, Meldeschluss, cancellations. Startlist will replace that spreadsheet with a local app. This first change ships only the running shell with the club look so later slices land inside shared chrome instead of reinventing layout and brand.

## What Changes

- Scaffold a local TypeScript web app that runs empty under the club chrome
- Add a sticky app header (DSD wordmark, primary nav stubs, account placeholder) reused across pages
- Apply club visual tokens: Bricolage Grotesque headings, Lato body, accent/ink/link/cream colours, DSD wordmark from `public/dsd-logo.png`
- Show a minimal empty-state title or short copy under the header (no calendars or data)
- Add lint, typecheck, and test scripts so the slice can be marked done when they pass

## Capabilities

### New Capabilities

- `app-shell`: Sticky club chrome (brand, nav, account), visual tokens, and the empty landing surface for Startlist

### Modified Capabilities

- (none)

## Impact

- Greenfield app: no existing application code; introduces the web stack, static assets, and shell UI
- Wordmark already present at `public/dsd-logo.png` (brief’s `images/` path maps here)
- Out of scope: calendars, start lists, riders, SQLite, Startgeld, real login/auth, hosting
