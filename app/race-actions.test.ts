import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cookieState = vi.hoisted(() => ({ value: undefined as string | undefined }));

vi.mock("next/cache", () => ({
  refresh: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
}));

vi.mock("next/headers", async () => {
  const { COOKIE_NAME } = await import("@/lib/session");
  return {
    cookies: async () => ({
      get: (name: string) =>
        name === COOKIE_NAME && cookieState.value ? { value: cookieState.value } : undefined,
    }),
  };
});

import { addRiderAction } from "./race-actions";
import { closeDb } from "@/lib/db";
import { getRace } from "@/lib/season";
import { authenticate, seal } from "@/lib/session";
import { raceId, raceSlug } from "@/lib/slug";

let directory: string;

beforeEach(() => {
  directory = mkdtempSync(path.join(tmpdir(), "startlist-"));
  process.env.STARTLIST_DB = path.join(directory, "startlist.sqlite");
  closeDb();
  cookieState.value = seal(authenticate("leo", "leo")!);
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

  it("adds Mia F. for a signed-in rider and ignores a signed-out add of Leo K.", async () => {
    const merkenId = raceId("amateure", raceSlug("Rund um Merken"));
    const addMia = new FormData();
    addMia.set("raceId", merkenId);
    addMia.set("name", "Mia F.");
    await addRiderAction(addMia);

    const afterMia = getRace("amateure", raceSlug("Rund um Merken"));
    expect(afterMia?.riders).toContain("Mia F.");
    expect(afterMia?.riders).toHaveLength(7);

    cookieState.value = undefined;
    const addLeo = new FormData();
    addLeo.set("raceId", merkenId);
    addLeo.set("name", "Leo K.");
    await expect(addRiderAction(addLeo)).rejects.toThrow("REDIRECT:/login");

    const after = getRace("amateure", raceSlug("Rund um Merken"));
    expect(after?.riders).toHaveLength(7);
    expect(after?.riders).not.toContain("Leo K.");
  });
});
