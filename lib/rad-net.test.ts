import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseOfficialTable } from "./rad-net";

const withCross = readFileSync("lib/fixtures/rad-net-with-cross.html", "utf8");

describe("rad-net table", () => {
  it("keeps title, start weekday, date span, and a real deadline", () => {
    const races = parseOfficialTable(withCross);
    expect(races.map((race) => race.name)).toEqual([
      "2. Weihnachts-Stadion-Cross Nienhagen - 5. Lauf CX-Cup NDS Finale",
      "Winterbahnmeisterschaft Büttgen 2026 p/b Broich Catering",
      "MTB Rennen 'Rund um den Madlower Badesee' Cottbus",
    ]);
    expect(races[0]).toEqual({
      name: "2. Weihnachts-Stadion-Cross Nienhagen - 5. Lauf CX-Cup NDS Finale",
      weekday: "Samstag",
      date: "19.12.2026 bis 19.12.2026",
      meldeschluss: "14.12.2026",
    });
    expect(races[1]).toMatchObject({
      weekday: "Samstag",
      date: "19.12.2026 bis 20.12.2026",
      meldeschluss: "05.12.2026",
    });
    expect(races[2]).toMatchObject({
      weekday: "Sonntag",
      date: "03.01.2027",
      meldeschluss: null,
    });
    expect(races.every((race) => !("cancelled" in race))).toBe(true);
  });
});
