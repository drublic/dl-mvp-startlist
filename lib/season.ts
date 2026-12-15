import { getDb, integer, maybeText, text } from "./db";
import { cancelledMark, seedCategories, type SeedRace } from "./inventory";
import { raceId, raceSlug } from "./slug";

export type RaceRecord = {
  id: string;
  categoryId: string;
  slug: string;
  name: string;
  weekday: string;
  date: string;
  meldeschluss: string | null;
  cancelled: boolean;
  riders: string[];
};

export type CategoryRecord = {
  id: string;
  name: string;
  races: RaceRecord[];
};

export function seedViews(): CategoryRecord[] {
  return seedCategories.map((category) => ({
    id: category.id,
    name: category.name,
    races: category.races.map((race) => toRace(category.id, race)),
  }));
}

export function listCalendars(): CategoryRecord[] {
  const db = getDb();
  const races = db
    .prepare(
      `SELECT
        categories.id AS category_id,
        categories.name AS category_name,
        races.id,
        races.slug,
        races.name,
        races.weekday,
        races.date_label,
        races.meldeschluss,
        races.cancelled
      FROM categories
      JOIN races ON races.category_id = categories.id
      ORDER BY categories.position, races.position`,
    )
    .all();
  const riders = db
    .prepare(
      "SELECT race_id, name FROM riders ORDER BY race_id, position",
    )
    .all();
  const namesByRace = new Map<string, string[]>();
  for (const rider of riders) {
    const raceKey = text(rider.race_id);
    const names = namesByRace.get(raceKey) ?? [];
    names.push(text(rider.name));
    namesByRace.set(raceKey, names);
  }

  const categories: CategoryRecord[] = [];
  for (const row of races) {
    const categoryId = text(row.category_id);
    let category = categories.find((item) => item.id === categoryId);
    if (!category) {
      category = { id: categoryId, name: text(row.category_name), races: [] };
      categories.push(category);
    }
    const id = text(row.id);
    category.races.push({
      id,
      categoryId,
      slug: text(row.slug),
      name: text(row.name),
      weekday: text(row.weekday),
      date: text(row.date_label),
      meldeschluss: maybeText(row.meldeschluss),
      cancelled: integer(row.cancelled) === 1,
      riders: namesByRace.get(id) ?? [],
    });
  }
  return categories;
}

export function getRace(categoryId: string, slug: string): RaceRecord | null {
  for (const category of listCalendars()) {
    if (category.id !== categoryId) continue;
    return category.races.find((race) => race.slug === slug) ?? null;
  }
  return null;
}

export function addRider(raceKey: string, rawName: string): void {
  const name = rawName.trim();
  if (!name) return;
  const db = getDb();
  const race = db.prepare("SELECT cancelled FROM races WHERE id = ?").get(raceKey);
  if (!race || integer(race.cancelled) === 1) return;
  const existing = db
    .prepare("SELECT name FROM riders WHERE race_id = ?")
    .all(raceKey);
  if (existing.some((row) => text(row.name) === name)) return;
  const maxPosition = db
    .prepare(
      "SELECT COALESCE(MAX(position), -1) AS max_position FROM riders WHERE race_id = ?",
    )
    .get(raceKey);
  const next = maxPosition ? integer(maxPosition.max_position) + 1 : 0;
  db.prepare(
    "INSERT INTO riders (race_id, name, position) VALUES (?, ?, ?)",
  ).run(raceKey, name, next);
}

export function removeRider(raceKey: string, rawName: string): void {
  const name = rawName.trim();
  if (!name) return;
  const db = getDb();
  const race = db.prepare("SELECT cancelled FROM races WHERE id = ?").get(raceKey);
  if (!race || integer(race.cancelled) === 1) return;
  db.prepare("DELETE FROM riders WHERE race_id = ? AND name = ?").run(
    raceKey,
    name,
  );
}

function toRace(categoryId: string, race: SeedRace): RaceRecord {
  const slug = raceSlug(race.name);
  return {
    id: raceId(categoryId, slug),
    categoryId,
    slug,
    name: race.name,
    weekday: race.weekday,
    date: race.date,
    meldeschluss: race.meldeschluss,
    cancelled: race.name.includes(cancelledMark),
    riders: [...race.riders],
  };
}
