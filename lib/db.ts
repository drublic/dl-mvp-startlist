import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync, type SQLOutputValue } from "node:sqlite";
import { cancelledMark, seedCategories } from "./inventory";
import { raceId, raceSlug } from "./slug";

const defaultPath = path.join(process.cwd(), "data", "startlist.sqlite");

let open: { file: string; db: DatabaseSync } | null = null;

export function databasePath(): string {
  return process.env.STARTLIST_DB ?? defaultPath;
}

export function getDb(): DatabaseSync {
  const file = databasePath();
  if (open?.file === file && open.db.isOpen) return open.db;
  if (open?.db.isOpen) open.db.close();
  mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      position INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS races (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL,
      slug TEXT NOT NULL,
      name TEXT NOT NULL,
      weekday TEXT NOT NULL,
      date_label TEXT NOT NULL,
      meldeschluss TEXT,
      cancelled INTEGER NOT NULL,
      position INTEGER NOT NULL,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
    CREATE TABLE IF NOT EXISTS riders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      race_id TEXT NOT NULL,
      name TEXT NOT NULL,
      position INTEGER NOT NULL,
      FOREIGN KEY (race_id) REFERENCES races(id)
    );
    CREATE TABLE IF NOT EXISTS startgeld_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rider_name TEXT NOT NULL,
      race_id TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      status TEXT NOT NULL,
      UNIQUE (rider_name, race_id)
    );
    CREATE TABLE IF NOT EXISTS official_races (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      name TEXT NOT NULL,
      weekday TEXT NOT NULL,
      date_label TEXT NOT NULL,
      meldeschluss TEXT,
      position INTEGER NOT NULL
    );
  `);
  seedIfEmpty(db);
  open = { file, db };
  return db;
}

export function closeDb(): void {
  if (open?.db.isOpen) open.db.close();
  open = null;
}

function seedIfEmpty(db: DatabaseSync): void {
  const count = db.prepare("SELECT COUNT(*) AS count FROM races").get();
  if (!count || Number(count.count) > 0) return;

  const insertCategory = db.prepare(
    "INSERT INTO categories (id, name, position) VALUES (?, ?, ?)",
  );
  const insertRace = db.prepare(
    `INSERT INTO races (
      id, category_id, slug, name, weekday, date_label, meldeschluss, cancelled, position
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insertRider = db.prepare(
    "INSERT INTO riders (race_id, name, position) VALUES (?, ?, ?)",
  );

  db.exec("BEGIN");
  try {
    seedCategories.forEach((category, categoryPosition) => {
      insertCategory.run(category.id, category.name, categoryPosition);
      category.races.forEach((race, racePosition) => {
        const slug = raceSlug(race.name);
        const id = raceId(category.id, slug);
        insertRace.run(
          id,
          category.id,
          slug,
          race.name,
          race.weekday,
          race.date,
          race.meldeschluss,
          race.name.includes(cancelledMark) ? 1 : 0,
          racePosition,
        );
        race.riders.forEach((name, riderPosition) => {
          insertRider.run(id, name, riderPosition);
        });
      });
    });
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function text(value: SQLOutputValue): string {
  if (typeof value !== "string") throw new Error("Expected text from SQLite");
  return value;
}

export function maybeText(value: SQLOutputValue): string | null {
  if (value === null) return null;
  return text(value);
}

export function integer(value: SQLOutputValue): number {
  if (typeof value === "number") return value;
  if (typeof value === "bigint") return Number(value);
  throw new Error("Expected an integer from SQLite");
}
