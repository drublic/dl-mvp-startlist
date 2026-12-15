import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { closeDb, getDb } from "./db";
import { addRider, getRace, listCalendars, removeRider } from "./season";
import { raceId, raceSlug } from "./slug";

const merkenId = raceId("amateure", raceSlug("Rund um Merken"));
const eliteMerkenId = raceId("elite-amateure", raceSlug("Rund um Merken"));
const rheinbachId = raceId("amateure", raceSlug("Rund in Rheinbach — cancelled"));

let directory: string;

beforeEach(() => {
  directory = mkdtempSync(path.join(tmpdir(), "startlist-"));
  process.env.STARTLIST_DB = path.join(directory, "startlist.sqlite");
  closeDb();
});

afterEach(() => {
  closeDb();
  rmSync(directory, { recursive: true, force: true });
  delete process.env.STARTLIST_DB;
});

function race(categoryName: string, name: string) {
  const category = listCalendars().find((item) => item.name === categoryName);
  const found = category?.races.find((item) => item.name === name);
  if (!found) throw new Error(`Missing ${categoryName} / ${name}`);
  return found;
}

describe("season database", () => {
  it("creates category, race, and rider tables in the sqlite file", () => {
    const names = getDb()
      .prepare(
        "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
      )
      .all()
      .map((row) => row.name);
    expect(names).toEqual([
      "categories",
      "races",
      "riders",
      "startgeld_requests",
      "official_races",
    ]);
    expect(process.env.STARTLIST_DB).toMatch(/startlist\.sqlite$/);
  });

  it("seeds every inventory race once, in order, with no stichtag or notes", () => {
    const calendars = listCalendars();
    expect(calendars.map((category) => category.name)).toEqual([
      "Amateure",
      "Elite-Amateure",
      "Frauen",
    ]);
    expect(calendars.map((category) => category.races.length)).toEqual([
      10, 4, 8,
    ]);

    expect(summaries("Amateure")).toEqual([
      ["12. Herforder Frühjahrspreis", "Sonntag", "15.03.", "08.03.", false, ["Jonas B.", "Tim R."]],
      ["Werne Frühjahrs Cup", "Samstag", "21.03.", "16.03.", false, ["Paul W."]],
      ["Olfener Frühjahrs Cup", "Sonntag", "22.03.", "16.03.", false, ["Erik S."]],
      ["Rund um Merken", "Sonntag", "29.03.", "25.03.", false, ["Jonas B.", "Tim R.", "Paul W.", "Alex M.", "Erik S.", "Max H."]],
      ["Großer Osterpreis von Ahrweiler", "Montag", "06.04.", "03.04.", false, ["Jonas B.", "Paul W.", "Max H."]],
      ["Rund in Fischeln", "Sonntag", "26.04.", "24.04.", false, ["Jonas B.", "Tim R.", "Alex M.", "Erik S.", "Paul W."]],
      ["75. Rund in Refrath", "Donnerstag", "14.05.", "10.05.", false, ["Jonas B.", "Tim R.", "Alex M.", "Max H."]],
      ["Rund in Rheinbach — cancelled", "Sonntag", "28.06.", null, true, []],
      ["Rund um die Kö (Düsseldorf)", "Sonntag", "09.08.", null, false, ["Jonas B.", "Paul W.", "Erik S.", "Max H."]],
      ["Poller Wiesen Crit Köln", "Sonntag", "20.09.", null, false, ["Jonas B.", "Tim R.", "Alex M.", "Paul W.", "Erik S."]],
    ]);
    expect(summaries("Elite-Amateure")).toEqual([
      ["12. Herforder Frühjahrspreis", "Sonntag", "15.03.", "08.03.", false, []],
      ["Rund um Merken", "Sonntag", "29.03.", "25.03.", false, ["Alex M."]],
      ["75. Rund in Refrath", "Donnerstag", "14.05.", "10.05.", false, ["Alex M.", "Ben F."]],
      ["Rund um die Kö (Düsseldorf)", "Sonntag", "09.08.", null, false, []],
    ]);
    expect(summaries("Frauen")).toEqual([
      ["12. Herforder Frühjahrspreis (Frauen)", "Sonntag", "15.03.", "08.03.", false, ["Lea K.", "Mira S."]],
      ["Werne Frühjahrs Cup (Frauen)", "Samstag", "21.03.", "16.03.", false, ["Nora H."]],
      ["Rund um Merken (Frauen)", "Sonntag", "29.03.", "25.03.", false, ["Lea K.", "Mira S.", "Nora H.", "Sara W."]],
      ["Großer Osterpreis von Ahrweiler (Frauen)", "Montag", "06.04.", "03.04.", false, ["Lea K.", "Nora H.", "Anna P."]],
      ["75. Rund in Refrath (Frauen)", "Donnerstag", "14.05.", "10.05.", false, ["Lea K.", "Mira S.", "Sara W."]],
      ["Rund in Rheinbach (Frauen) — cancelled", "Sonntag", "28.06.", null, true, []],
      ["Rund um die Kö Düsseldorf (Frauen)", "Sonntag", "09.08.", null, false, ["Lea K.", "Nora H.", "Mira S.", "Anna P."]],
      ["Poller Wiesen Crit Köln (Frauen)", "Sonntag", "20.09.", null, false, ["Mira S.", "Sara W.", "Anna P."]],
    ]);

    const names = calendars.flatMap((category) =>
      category.races.map((item) => item.name),
    );
    expect(names.some((name) => /stichtag|notes/i.test(name))).toBe(false);
    expect(merkenId).not.toBe(eliteMerkenId);
    expect(listCalendars().flatMap((category) => category.races).length).toBe(22);
  });
});

describe("start list edits", () => {
  it("adds Leo K. and ignores blanks and padded duplicates", () => {
    addRider(merkenId, "Leo K.");
    let merken = race("Amateure", "Rund um Merken");
    expect(merken.riders).toContain("Leo K.");
    expect(merken.riders).toHaveLength(7);

    addRider(merkenId, "   ");
    addRider(merkenId, "  Jonas B.  ");
    merken = race("Amateure", "Rund um Merken");
    expect(merken.riders.filter((name) => name === "Jonas B.")).toHaveLength(1);
    expect(merken.riders).toHaveLength(7);
  });

  it("treats a different case as a new name", () => {
    addRider(merkenId, "jonas b.");
    const merken = race("Amateure", "Rund um Merken");
    expect(merken.riders).toContain("jonas b.");
    expect(merken.riders.filter((name) => name === "Jonas B.")).toHaveLength(1);
    expect(merken.riders).toHaveLength(7);
  });

  it("removes a seeded rider and ignores a name that is not listed", () => {
    removeRider(merkenId, "Leo K.");
    expect(race("Amateure", "Rund um Merken").riders).toHaveLength(6);

    removeRider(merkenId, "Max H.");
    const merken = race("Amateure", "Rund um Merken");
    expect(merken.riders).not.toContain("Max H.");
    expect(merken.riders).toHaveLength(5);
  });

  it("rejects adds on cancelled Rheinbach and keeps a rider already on a cancelled fixture", () => {
    addRider(rheinbachId, "Jonas B.");
    expect(race("Amateure", "Rund in Rheinbach — cancelled").riders).toEqual([]);

    const fixtureId = "amateure/fixture-cancelled";
    getDb()
      .prepare(
        `INSERT INTO races (
          id, category_id, slug, name, weekday, date_label, meldeschluss, cancelled, position
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        fixtureId,
        "amateure",
        "fixture-cancelled",
        "Fixture — cancelled",
        "Sonntag",
        "01.01.",
        null,
        1,
        99,
      );
    getDb()
      .prepare("INSERT INTO riders (race_id, name, position) VALUES (?, ?, ?)")
      .run(fixtureId, "Jonas B.", 0);

    removeRider(fixtureId, "Jonas B.");
    const fixture = getRace("amateure", "fixture-cancelled");
    expect(fixture?.riders).toEqual(["Jonas B."]);
    expect(fixture?.riders).toHaveLength(1);
  });

  it("keeps Elite Merken unchanged when Leo K. is added to Amateure Merken", () => {
    addRider(merkenId, "Leo K.");
    const elite = race("Elite-Amateure", "Rund um Merken");
    expect(elite.riders).toEqual(["Alex M."]);
    expect(elite.id).toBe(eliteMerkenId);
  });

  it("keeps edits and the cancelled race when a new process opens the file", () => {
    addRider(merkenId, "Leo K.");
    closeDb();
    expect(readInNewProcess().riders).toEqual([
      "Jonas B.",
      "Tim R.",
      "Paul W.",
      "Alex M.",
      "Erik S.",
      "Max H.",
      "Leo K.",
    ]);

    closeDb();
    rmSync(process.env.STARTLIST_DB!, { force: true });
    removeRider(merkenId, "Max H.");
    closeDb();
    const removed = readInNewProcess();
    expect(removed.riders).not.toContain("Max H.");
    expect(removed.riders).toHaveLength(5);

    expect(removed.cancelled).toBe(1);
  });
});

function summaries(categoryName: string) {
  const category = listCalendars().find((item) => item.name === categoryName);
  return category?.races.map((item) => [
    item.name,
    item.weekday,
    item.date,
    item.meldeschluss,
    item.cancelled,
    item.riders,
  ]);
}

function readInNewProcess(): { riders: string[]; cancelled: number } {
  const script = `
    const { DatabaseSync } = require("node:sqlite");
    const db = new DatabaseSync(process.env.STARTLIST_DB);
    const riders = db.prepare(
      "SELECT name FROM riders WHERE race_id = 'amateure/rund-um-merken' ORDER BY position"
    ).all().map((row) => row.name);
    const cancelled = db.prepare(
      "SELECT cancelled FROM races WHERE id = 'amateure/rund-in-rheinbach-cancelled'"
    ).get();
    db.close();
    console.log(JSON.stringify({ riders, cancelled: cancelled.cancelled }));
  `;
  const result = spawnSync(process.execPath, ["-e", script], {
    encoding: "utf8",
    env: { ...process.env },
  });
  expect(result.status, result.stderr).toBe(0);
  return JSON.parse(result.stdout) as { riders: string[]; cancelled: number };
}
