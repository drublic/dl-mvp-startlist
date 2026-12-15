import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { appearanceBootScript, resolveTheme } from "./appearance";

describe("resolveTheme", () => {
  it("follows the scheme when nothing is stored", () => {
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(null, false)).toBe("light");
  });

  it("lets a stored light choice win over a dark scheme", () => {
    expect(resolveTheme("light", true)).toBe("light");
  });

  it("returns dark when dark is stored", () => {
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("follows the scheme for system and for an unknown value", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("blue", true)).toBe("dark");
    expect(resolveTheme("blue", false)).toBe("light");
  });
});

describe("appearanceBootScript", () => {
  it("uses the same resolver as the module", () => {
    const theme = runBoot("light", true);
    expect(theme).toBe(resolveTheme("light", true));
    expect(runBoot(null, true)).toBe("dark");
    expect(appearanceBootScript()).toContain("startlist-appearance");
  });
});

describe("appearance module", () => {
  it("does not reference the season database", () => {
    const source = readFileSync("lib/appearance.ts", "utf8");
    expect(source).not.toMatch(/season|getDb|sqlite/i);
  });
});

function runBoot(stored: string | null, prefersDark: boolean): string | undefined {
  const localStorage = { getItem: () => stored };
  const window = { matchMedia: () => ({ matches: prefersDark }) };
  const document = { documentElement: { dataset: {} as { theme?: string } } };
  const run = new Function("localStorage", "window", "document", appearanceBootScript());
  run(localStorage, window, document);
  return document.documentElement.dataset.theme;
}
