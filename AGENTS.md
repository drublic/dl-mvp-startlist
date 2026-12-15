# Startlist

Local club race planner. Replaces the season Excel.

## How we work

- Keep this file a map. Point at specs, decisions, commands, constraints — do not paste the whole manual here.
- Always OpenSpec. Every change lives in `openspec/`: propose → review → apply one slice. Code only from a change.
- Specs in English.

## Stack

- TypeScript throughout, `strict`. Local web app. Persist with SQLite on disk so a refresh keeps the data.
- A slice is done when lint, typecheck, and tests all pass. Drive them from `package.json` scripts; add those scripts if they are missing.
- Tests cover the spec scenarios you just shipped.

## Product

Three categories: Amateure, Elite-Amateure, Frauen. A race has a name, weekday, date, and Meldeschluss. The start list is the names on that race. Cancelled races stay listed; riders stay as they are.

Look: DSD wordmark `./public/dsd-logo.png`), Bricolage headings, Lato body. Colours and chrome come later.
