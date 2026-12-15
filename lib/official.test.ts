import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { closeDb } from "./db";
import {
  importOfficialFixture,
  importOfficialHtml,
  importPublishedTable,
  listOfficialRaces,
} from "./official";
import { getRace, listCalendars } from "./season";
import { raceId, raceSlug } from "./slug";

const withCross = "lib/fixtures/rad-net-with-cross.html";
const withoutCross = "lib/fixtures/rad-net-without-cross.html";
const cross = "2. Weihnachts-Stadion-Cross Nienhagen - 5. Lauf CX-Cup NDS Finale";
const buettgen = "Winterbahnmeisterschaft Büttgen 2026 p/b Broich Catering";

let directory: string;

beforeEach(() => {
  directory = mkdtempSync(path.join(tmpdir(), "startlist-official-"));
  process.env.STARTLIST_DB = path.join(directory, "startlist.sqlite");
  closeDb();
});

afterEach(() => {
  closeDb();
  rmSync(directory, { recursive: true, force: true });
  delete process.env.STARTLIST_DB;
});

describe("official race import", () => {
  it("replaces the official list and leaves the club season in place", () => {
    expect(importOfficialFixture(withCross)).toBe("ok");
    expect(listOfficialRaces().map((race) => race.name)).toEqual([
      cross,
      buettgen,
      "MTB Rennen 'Rund um den Madlower Badesee' Cottbus",
    ]);
    expect(listOfficialRaces()[0]).toMatchObject({
      weekday: "Samstag",
      date: "19.12.2026 bis 19.12.2026",
      meldeschluss: "14.12.2026",
    });
    expect(listOfficialRaces()[1]).toMatchObject({
      id: `official/${raceSlug(buettgen)}`,
      weekday: "Samstag",
      date: "19.12.2026 bis 20.12.2026",
      meldeschluss: "05.12.2026",
    });

    expect(importOfficialFixture(withoutCross)).toBe("ok");
    expect(listOfficialRaces().map((race) => race.name)).toEqual([
      buettgen,
      "MTB Rennen 'Rund um den Madlower Badesee' Cottbus",
    ]);

    const merken = getRace("amateure", raceSlug("Rund um Merken"));
    expect(merken?.riders).toEqual([
      "Jonas B.",
      "Tim R.",
      "Paul W.",
      "Alex M.",
      "Erik S.",
      "Max H.",
    ]);
    const rheinbach = listCalendars()
      .find((category) => category.id === "amateure")
      ?.races.find((race) => race.id === raceId("amateure", raceSlug("Rund in Rheinbach — cancelled")));
    expect(rheinbach?.cancelled).toBe(true);
  });

  it("keeps the stored list when the table cannot be read", async () => {
    expect(importOfficialFixture(withCross)).toBe("ok");
    expect(importOfficialHtml("not html")).toBe("failed");
    expect(await importPublishedTable(async () => {
      throw new Error("offline");
    })).toBe("failed");
    expect(listOfficialRaces().map((race) => race.name)).toContain(buettgen);
  });

  it("suffixes a repeated slug", () => {
    const html = `<table><tr>
      <td>Sa, 19.12.2026</td><td>Same Cup</td><td></td><td></td><td></td><td>01.01.2027</td><td>Ausgeschrieben</td>
    </tr><tr>
      <td>So, 20.12.2026</td><td>Same Cup</td><td></td><td></td><td></td><td></td><td>Vorläufiger Termin</td>
    </tr></table>`;
    expect(importOfficialHtml(html)).toBe("ok");
    expect(listOfficialRaces().map((race) => race.id)).toEqual([
      "official/same-cup",
      "official/same-cup-1",
    ]);
  });

  it("keeps Büttgen after a new process opens the file", () => {
    expect(importOfficialFixture(withCross)).toBe("ok");
    closeDb();
    const stored = readInNewProcess();
    expect(stored).toEqual({
      name: buettgen,
      weekday: "Samstag",
      date: "19.12.2026 bis 20.12.2026",
      meldeschluss: "05.12.2026",
    });
  });
});

function readInNewProcess(): {
  name: string;
  weekday: string;
  date: string;
  meldeschluss: string;
} {
  const script = `
    const { DatabaseSync } = require("node:sqlite");
    const db = new DatabaseSync(process.env.STARTLIST_DB);
    const row = db.prepare(
      "SELECT name, weekday, date_label, meldeschluss FROM official_races WHERE name LIKE 'Winterbahnmeisterschaft%'"
    ).get();
    db.close();
    console.log(JSON.stringify({
      name: row.name,
      weekday: row.weekday,
      date: row.date_label,
      meldeschluss: row.meldeschluss,
    }));
  `;
  const result = spawnSync(process.execPath, ["-e", script], {
    encoding: "utf8",
    env: { ...process.env },
  });
  expect(result.status, result.stderr).toBe(0);
  return JSON.parse(result.stdout) as {
    name: string;
    weekday: string;
    date: string;
    meldeschluss: string;
  };
}
