import { getDb, integer, text } from "./db";

export type StartgeldStatus = "open" | "closed";

export type StartgeldRequest = {
  id: number;
  riderName: string;
  raceId: string;
  raceName: string;
  categoryName: string;
  amountCents: number;
  amountLabel: string;
  status: StartgeldStatus;
};

export function parseAmountCents(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^\d+([.,]\d{1,2})?$/.test(trimmed)) return null;
  const [whole, fraction = ""] = trimmed.replace(",", ".").split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(cents) || cents <= 0) return null;
  return cents;
}

export function formatAmount(cents: number): string {
  const euros = Math.trunc(cents / 100);
  const rest = Math.abs(cents % 100);
  return `${euros},${String(rest).padStart(2, "0")} €`;
}

export function requestStartgeld(
  riderName: string,
  raceId: string,
  amountText: string,
): StartgeldRequest | null {
  const amountCents = parseAmountCents(amountText);
  if (!riderName || amountCents === null) return null;
  const db = getDb();
  const race = db
    .prepare("SELECT cancelled FROM races WHERE id = ?")
    .get(raceId);
  if (!race || integer(race.cancelled) === 1) return null;
  const names = db
    .prepare("SELECT name FROM riders WHERE race_id = ?")
    .all(raceId);
  if (!names.some((row) => text(row.name) === riderName)) return null;
  const existing = db
    .prepare(
      "SELECT id FROM startgeld_requests WHERE rider_name = ? AND race_id = ?",
    )
    .get(riderName, raceId);
  if (existing) return null;
  const inserted = db
    .prepare(
      `INSERT INTO startgeld_requests (rider_name, race_id, amount_cents, status)
       VALUES (?, ?, ?, 'open')`,
    )
    .run(riderName, raceId, amountCents);
  return findRequest(Number(inserted.lastInsertRowid));
}

export function listStartgeldForRider(riderName: string): StartgeldRequest[] {
  return listWhere("startgeld_requests.rider_name = ?", [riderName]);
}

export function listStartgeld(): StartgeldRequest[] {
  return listWhere("1 = 1", []);
}

export function closeStartgeld(id: number): void {
  getDb()
    .prepare(
      "UPDATE startgeld_requests SET status = 'closed' WHERE id = ? AND status = 'open'",
    )
    .run(id);
}

function findRequest(id: number): StartgeldRequest | null {
  return listWhere("startgeld_requests.id = ?", [id])[0] ?? null;
}

function listWhere(
  clause: string,
  params: Array<string | number>,
): StartgeldRequest[] {
  const rows = getDb()
    .prepare(
      `SELECT
        startgeld_requests.id,
        startgeld_requests.rider_name,
        startgeld_requests.race_id,
        startgeld_requests.amount_cents,
        startgeld_requests.status,
        races.name AS race_name,
        categories.name AS category_name
      FROM startgeld_requests
      JOIN races ON races.id = startgeld_requests.race_id
      JOIN categories ON categories.id = races.category_id
      WHERE ${clause}
      ORDER BY startgeld_requests.id`,
    )
    .all(...params);
  return rows.map((row) => {
    const amountCents = integer(row.amount_cents);
    const status = text(row.status);
    return {
      id: integer(row.id),
      riderName: text(row.rider_name),
      raceId: text(row.race_id),
      raceName: text(row.race_name),
      categoryName: text(row.category_name),
      amountCents,
      amountLabel: formatAmount(amountCents),
      status: status === "closed" ? "closed" : "open",
    };
  });
}
