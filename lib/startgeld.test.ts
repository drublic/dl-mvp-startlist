import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { closeDb, getDb } from "./db";
import { addRider, getRace, removeRider } from "./season";
import { raceId, raceSlug } from "./slug";
import {
  closeStartgeld,
  listStartgeld,
  listStartgeldForRider,
  requestStartgeld,
} from "./startgeld";

const merkenId = raceId("amateure", raceSlug("Rund um Merken"));
const eliteMerkenId = raceId("elite-amateure", raceSlug("Rund um Merken"));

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

describe("startgeld requests", () => {
  it("stores Leo K.'s 15,00 € request and leaves the start list at 7", () => {
    addRider(merkenId, "Leo K.");
    const stored = requestStartgeld("Leo K.", merkenId, "15,00");
    expect(stored?.amountLabel).toBe("15,00 €");
    expect(stored?.status).toBe("open");
    expect(stored?.raceName).toBe("Rund um Merken");
    expect(stored?.categoryName).toBe("Amateure");
    const merken = getRace("amateure", raceSlug("Rund um Merken"));
    expect(merken?.riders).toHaveLength(7);
  });

  it("accepts 15.00 as the same amount", () => {
    addRider(merkenId, "Leo K.");
    expect(requestStartgeld("Leo K.", merkenId, "15.00")?.amountCents).toBe(1500);
  });

  it("refuses a rider who is not on the race, a zero amount, and a second request", () => {
    expect(requestStartgeld("Leo K.", merkenId, "15,00")).toBeNull();
    expect(listStartgeld()).toEqual([]);

    addRider(merkenId, "Leo K.");
    expect(requestStartgeld("Leo K.", merkenId, "0")).toBeNull();
    expect(requestStartgeld("Leo K.", merkenId, "-5")).toBeNull();
    expect(requestStartgeld("Leo K.", merkenId, "abc")).toBeNull();
    expect(listStartgeld()).toEqual([]);

    requestStartgeld("Leo K.", merkenId, "15,00");
    expect(requestStartgeld("Leo K.", merkenId, "20,00")).toBeNull();
    const requests = listStartgeldForRider("Leo K.");
    expect(requests).toHaveLength(1);
    expect(requests[0]?.amountLabel).toBe("15,00 €");
    expect(requests[0]?.status).toBe("open");
  });

  it("treats Elite Merken as a different race", () => {
    addRider(merkenId, "Leo K.");
    addRider(eliteMerkenId, "Leo K.");
    requestStartgeld("Leo K.", merkenId, "15,00");
    requestStartgeld("Leo K.", eliteMerkenId, "15,00");
    expect(listStartgeldForRider("Leo K.")).toHaveLength(2);
  });

  it("refuses a cancelled fixture that already lists the rider", () => {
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
      .run(fixtureId, "Leo K.", 0);

    expect(requestStartgeld("Leo K.", fixtureId, "15,00")).toBeNull();
    expect(listStartgeld()).toEqual([]);
    const fixture = getRace("amateure", "fixture-cancelled");
    expect(fixture?.cancelled).toBe(true);
  });

  it("lists only that rider, keeps a closed row, and survives removal and a new process", () => {
    addRider(merkenId, "Leo K.");
    requestStartgeld("Leo K.", merkenId, "15,00");
    requestStartgeld("Jonas B.", merkenId, "12,00");

    const leos = listStartgeldForRider("Leo K.");
    expect(leos.map((item) => item.amountLabel)).toEqual(["15,00 €"]);
    expect(leos.some((item) => item.riderName === "Jonas B.")).toBe(false);

    removeRider(merkenId, "Leo K.");
    expect(getRace("amateure", raceSlug("Rund um Merken"))?.riders).not.toContain(
      "Leo K.",
    );
    expect(listStartgeldForRider("Leo K.")[0]).toMatchObject({
      amountLabel: "15,00 €",
      status: "open",
    });

    closeStartgeld(leos[0]!.id);
    expect(listStartgeldForRider("Leo K.")[0]?.status).toBe("closed");
    expect(listStartgeld().some((item) => item.riderName === "Leo K.")).toBe(true);

    closeDb();
    const fromNewProcess = readInNewProcess();
    expect(fromNewProcess).toMatchObject({
      rider: "Leo K.",
      amount: 1500,
      status: "closed",
    });
  });
});

function readInNewProcess(): { rider: string; amount: number; status: string } {
  const script = `
    const { DatabaseSync } = require("node:sqlite");
    const db = new DatabaseSync(process.env.STARTLIST_DB);
    const row = db.prepare(
      "SELECT rider_name, amount_cents, status FROM startgeld_requests WHERE rider_name = 'Leo K.'"
    ).get();
    db.close();
    console.log(JSON.stringify({ rider: row.rider_name, amount: row.amount_cents, status: row.status }));
  `;
  const result = spawnSync(process.execPath, ["-e", script], {
    encoding: "utf8",
    env: { ...process.env },
  });
  expect(result.status, result.stderr).toBe(0);
  return JSON.parse(result.stdout) as { rider: string; amount: number; status: string };
}
