export const APPEARANCE_KEY = "startlist-appearance";

export type AppearanceChoice = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export function normalizeChoice(stored: string | null): AppearanceChoice {
  if (stored === "light" || stored === "dark" || stored === "system") return stored;
  return "system";
}

export function resolveTheme(stored: string | null, prefersDark: boolean): ResolvedTheme {
  const choice =
    stored === "light" || stored === "dark" || stored === "system" ? stored : "system";
  if (choice === "system") return prefersDark ? "dark" : "light";
  return choice;
}

export function appearanceBootScript(): string {
  return `(function(){try{var stored=localStorage.getItem(${JSON.stringify(APPEARANCE_KEY)});var prefersDark=window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.dataset.theme=(${resolveTheme.toString()})(stored,prefersDark);}catch(e){}})();`;
}

export function applyStoredTheme(stored: string | null): ResolvedTheme {
  const theme = resolveTheme(
    stored,
    window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  document.documentElement.dataset.theme = theme;
  return theme;
}
