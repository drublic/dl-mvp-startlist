import { readFileSync } from "node:fs";
import { getDb, maybeText, text } from "./db";
import { parseOfficialTable } from "./rad-net";
import { raceSlug } from "./slug";

export type OfficialRace = {
  id: string;
  slug: string;
  name: string;
  weekday: string;
  date: string;
  meldeschluss: string | null;
};

export function listOfficialRaces(): OfficialRace[] {
  const rows = getDb()
    .prepare(
      `SELECT id, slug, name, weekday, date_label, meldeschluss
       FROM official_races
       ORDER BY position`,
    )
    .all();
  return rows.map((row) => ({
    id: text(row.id),
    slug: text(row.slug),
    name: text(row.name),
    weekday: text(row.weekday),
    date: text(row.date_label),
    meldeschluss: maybeText(row.meldeschluss),
  }));
}

export function getOfficialRace(slug: string): OfficialRace | null {
  return listOfficialRaces().find((race) => race.slug === slug) ?? null;
}

export function importOfficialHtml(html: string): "ok" | "failed" {
  const rows = parseOfficialTable(html);
  if (rows.length === 0) return "failed";

  const db = getDb();
  const insert = db.prepare(
    `INSERT INTO official_races (
      id, slug, name, weekday, date_label, meldeschluss, position
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  const seen = new Map<string, number>();

  db.exec("BEGIN");
  try {
    db.exec("DELETE FROM official_races");
    rows.forEach((row, position) => {
      const base = raceSlug(row.name);
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      const slug = count === 0 ? base : `${base}-${position}`;
      insert.run(
        `official/${slug}`,
        slug,
        row.name,
        row.weekday,
        row.date,
        row.meldeschluss,
        position,
      );
    });
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return "ok";
}

export function importOfficialFixture(file: string): "ok" | "failed" {
  return importOfficialHtml(readFileSync(file, "utf8"));
}

export async function importPublishedTable(
  read: () => Promise<string>,
): Promise<"ok" | "failed"> {
  let html: string;
  try {
    html = await read();
  } catch {
    return "failed";
  }
  if (!html.includes("<table")) return "failed";
  return importOfficialHtml(html);
}
