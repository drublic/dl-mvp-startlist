import { describe, expect, it } from "vitest";
import { gateDecision } from "./gate";
import {
  authenticate,
  clearSession,
  COOKIE_NAME,
  open,
  readSession,
  seal,
  writeSession,
  type CookieStore,
  type Session,
} from "./session";

function memoryJar(): CookieStore & { values: Map<string, string> } {
  const values = new Map<string, string>();
  return {
    values,
    get(name) {
      const value = values.get(name);
      return value === undefined ? undefined : { value };
    },
    set(name, value, options) {
      expect(options).toEqual({ httpOnly: true, sameSite: "lax", path: "/" });
      values.set(name, value);
    },
    delete(name) {
      values.delete(name);
    },
  };
}

describe("club session", () => {
  it("accepts the rider and the admin and rejects a wrong password", () => {
    expect(authenticate("leo", "leo")).toEqual({ role: "rider", name: "Leo K." });
    expect(authenticate("admin", "admin")).toEqual({
      role: "admin",
      name: "Club admin",
    });
    expect(authenticate("leo", "rider")).toBeNull();
  });

  it("round-trips a cookie and rejects a flipped role", () => {
    const session = authenticate("leo", "leo");
    expect(session).not.toBeNull();
    const token = seal(session as Session);
    expect(open(token)).toEqual({ role: "rider", name: "Leo K." });

    const dot = token.lastIndexOf(".");
    const body = token.slice(0, dot);
    const mac = token.slice(dot + 1);
    const flipped = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Session;
    flipped.role = "admin";
    const flippedBody = Buffer.from(JSON.stringify(flipped), "utf8").toString("base64url");
    expect(open(`${flippedBody}.${mac}`)).toBeNull();
  });

  it("clears the cookie so the next read is signed out", () => {
    const jar = memoryJar();
    const session = authenticate("leo", "leo");
    writeSession(jar, session as Session);
    expect(readSession(jar)?.name).toBe("Leo K.");
    expect(jar.values.has(COOKIE_NAME)).toBe(true);

    clearSession(jar);
    expect(readSession(jar)).toBeNull();
    expect(gateDecision("/", null)).toBe("login");
  });
});
