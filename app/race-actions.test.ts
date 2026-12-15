import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  refresh: vi.fn(),
}));

import { addRiderAction } from "./race-actions";
import { closeDb } from "@/lib/db";
import { getRace } from "@/lib/season";
import { raceId, raceSlug } from "@/lib/slug";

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

describe("race actions", () => {
  it("adds Leo K. to Merken and rejects Jonas B. on Rheinbach", async () => {
    const merkenId = raceId("amateure", raceSlug("Rund um Merken"));
    const rheinbachId = raceId("amateure", raceSlug("Rund in Rheinbach — cancelled"));

    const addLeo = new FormData();
    addLeo.set("raceId", merkenId);
    addLeo.set("name", "Leo K.");
    await addRiderAction(addLeo);

    const merken = getRace("amateure", raceSlug("Rund um Merken"));
    expect(merken?.riders).toContain("Leo K.");
    expect(merken?.riders).toHaveLength(7);

    const addJonas = new FormData();
    addJonas.set("raceId", rheinbachId);
    addJonas.set("name", "Jonas B.");
    await addRiderAction(addJonas);

    const rheinbach = getRace("amateure", raceSlug("Rund in Rheinbach — cancelled"));
    expect(rheinbach?.riders).toEqual([]);
    expect(rheinbach?.cancelled).toBe(true);
  });
});
