# Design

## Context

Greenfield repo: OpenSpec + `public/dsd-logo.png` + AGENTS stack notes; no `package.json` or app code yet. See proposal.md for motivation. Next product slice (`add-race-startlist`) will add calendars, start lists, and on-disk SQLite under this shell.

## Goals / Non-Goals

**Goals:**

- Boot a local TypeScript web app with shared sticky chrome and club tokens
- Structure layout so future routes reuse one header (no per-page rebuild)
- Ship lint, typecheck, and a thin Vitest test covering shell scenarios

**Non-Goals:**

- Data layer, seed, or API routes for races/riders
- Real auth or account menu behaviour
- Production hosting / deploy pipeline

## Decisions

### 1. Next.js (App Router) + TypeScript `strict`

- **Choice:** Next.js App Router, React, TypeScript strict, local `next dev`.
- **Why:** Next slice needs SQLite on disk and server-side persistence; App Router keeps UI and later route handlers in one TypeScript app without a second package.
- **Alternatives:** Vite SPA (simpler shell, awkward SQLite later); plain Node + HTML (no component model for shared layout).

### 2. Shared layout owns the header

- **Choice:** Root `layout` renders sticky header (brand, nav stubs, account placeholder) and a main content slot; landing page only supplies empty-state copy.
- **Why:** Matches “don’t rebuild header per page” and keeps scroll-under behaviour in one place.
- **Alternatives:** Header component imported on each page (easy to diverge).

### 3. Tokens as CSS variables; fonts via next/font (or equivalent)

- **Choice:** Global CSS variables for `#ff4801`, `#1c1a14`, `#2c5e7a`, `#f5f1e8`; Bricolage Grotesque for headings, Lato for body loaded through the framework font helper when available.
- **Why:** One source of truth for later slices; avoids inventing a parallel palette.
- **Alternatives:** Inline styles only; Tailwind with ad-hoc hex classes (harder to keep club tokens named).

### 4. Wordmark from `public/dsd-logo.png`

- **Choice:** Serve the existing asset at `/dsd-logo.png` (brief’s `images/dsd-logo.png` maps to this repo path).
- **Why:** File already lives in `public/`; no copy or rebrand asset.

### 5. Nav stubs without inventing product IA

- **Choice:** Header shows a small set of primary stub links (e.g. home / calendar placeholders). Stubs may be inert or `href="#"`-style until the race slice lands.
- **Why:** Spec requires visible primary nav now; category calendars arrive next change.
- **Alternatives:** Hide nav until features exist (fails the stub requirement).

### 6. Done = lint + typecheck + Vitest

- **Choice:** `package.json` scripts for lint, typecheck, and `test` (Vitest). At least one Vitest test asserts sticky header regions and empty state (no race UI).
- **Why:** The slice is done when lint, typecheck, and tests pass. Vitest is the runner for this app and later slices.
- **Alternatives:** Jest; Playwright-only for this thin shell check.

## Risks / Trade-offs

- [Stack heavier than a static page] → Mitigation: still the smallest path that won’t be thrown away for SQLite next.
- [Stub nav labels may rename next slice] → Mitigation: keep labels generic; wiring is intentionally shallow.
- [Font loading / CLS] → Mitigation: use framework font loading with fallbacks; visual polish over perfect metrics for this slice.

## Migration Plan

N/A — first app scaffold. Rollback is deleting the generated app files if the change is abandoned before merge.
