# 0001 - Persist the season in local SQLite

**Status:** accepted
**Date:** 2026-12-15
**Spec:** openspec/specs/category-calendar, openspec/specs/start-list, openspec/specs/app-shell
**Deciders:** Hans Reinl

## Context

The landing was an empty shell. This slice has to show three calendars, open a race, add and remove names, and keep that data after a new process starts. Node 26 already ships `node:sqlite`. The inventory in the category-calendar spec is the seed; the workbook is not in the repo.

## Decision

Use `node:sqlite` `DatabaseSync` at `data/startlist.sqlite`, overridable with `STARTLIST_DB`. Seed only when the race table is empty. Count riders with `COUNT`, not a stored column. Read at request time with `connection()` and `<Suspense>`, and do not cache the season. Writes go through server actions.

## Consequences

A build-time snapshot cannot freeze the seed. An existing database file is not re-seeded when the inventory changes. Tests use a temp file and presentational components so Vitest does not open the real database.

## Alternatives Considered

`better-sqlite3` (native addon, same prerender trap). A JSON file (not the required store). Parsing the workbook at boot (the file is not in the repo). Turning `cacheComponents` off (unrelated to this slice).
