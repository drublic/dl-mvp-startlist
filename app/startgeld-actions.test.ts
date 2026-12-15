import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Session } from "@/lib/session";

const sessionBox: { current: Session | null } = { current: null };

vi.mock("next/cache", () => ({
  refresh: vi.fn(),
}));

vi.mock("@/lib/current-session", () => ({
  currentSession: () => Promise.resolve(sessionBox.current),
}));

import { closeStartgeldAction, requestStartgeldAction } from "./startgeld-actions";
import { closeDb } from "@/lib/db";
import { addRider, getRace } from "@/lib/season";
import { listStartgeld, listStartgeldForRider, requestStartgeld } from "@/lib/startgeld";
import { raceId, raceSlug } from "@/lib/slug";

const merkenId = raceId("amateure", raceSlug("Rund um Merken"));

let directory: string;

beforeEach(() => {
  directory = mkdtempSync(path.join(tmpdir(), "startlist-"));
  process.env.STARTLIST_DB = path.join(directory, "startlist.sqlite");
  closeDb();
  sessionBox.current = null;
});

afterEach(() => {
  closeDb();
  rmSync(directory, { recursive: true, force: true });
  delete process.env.STARTLIST_DB;
});

describe("startgeld actions", () => {
  it("does not store a signed-out request", async () => {
    addRider(merkenId, "Leo K.");
    const form = new FormData();
    form.set("raceId", merkenId);
    form.set("amount", "15,00");
    form.set("name", "Leo K.");
    await requestStartgeldAction(form);
    expect(listStartgeld()).toEqual([]);
    expect(getRace("amateure", raceSlug("Rund um Merken"))?.riders).toHaveLength(7);
  });

  it("stores Leo K.'s request from the session and ignores a name in the form", async () => {
    addRider(merkenId, "Leo K.");
    sessionBox.current = { role: "rider", name: "Leo K." };
    const form = new FormData();
    form.set("raceId", merkenId);
    form.set("amount", "15,00");
    form.set("name", "Jonas B.");
    await requestStartgeldAction(form);
    const requests = listStartgeld();
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({
      riderName: "Leo K.",
      amountLabel: "15,00 €",
      status: "open",
    });
    expect(getRace("amateure", raceSlug("Rund um Merken"))?.riders).toHaveLength(7);
  });

  it("lets an admin close a request and ignores a rider close", async () => {
    addRider(merkenId, "Leo K.");
    const stored = requestStartgeld("Leo K.", merkenId, "15,00");
    sessionBox.current = { role: "rider", name: "Leo K." };
    const form = new FormData();
    form.set("id", String(stored?.id));
    await closeStartgeldAction(form);
    expect(listStartgeldForRider("Leo K.")[0]?.status).toBe("open");

    sessionBox.current = { role: "admin", name: "Club admin" };
    await closeStartgeldAction(form);
    expect(listStartgeldForRider("Leo K.")[0]?.status).toBe("closed");
    expect(listStartgeld()).toHaveLength(1);
  });
});
