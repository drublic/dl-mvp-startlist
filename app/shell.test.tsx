import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Calendars } from "./calendars";
import { SiteHeader } from "./site-header";
import { seedViews } from "@/lib/season";
import type { Session } from "@/lib/session";

const rider: Session = { role: "rider", name: "Leo K." };

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    <span role="img" aria-label={alt} data-src={src} />
  ),
}));

const css = readFileSync("app/globals.css", "utf8");

function renderLanding() {
  return render(
    <>
      <SiteHeader session={rider} signOutAction={() => undefined} />
      <Calendars categories={seedViews()} />
    </>,
  );
}

describe("app shell", () => {
  it("shows the club header and the three calendars", () => {
    renderLanding();

    const wordmark = screen.getByRole("img", { name: "DSD" });
    expect(wordmark).toHaveAttribute("data-src", "/dsd-logo.png");
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Amateure" })).toHaveAttribute(
      "href",
      "/#amateure",
    );
    expect(screen.getByRole("link", { name: "Elite-Amateure" })).toHaveAttribute(
      "href",
      "/#elite-amateure",
    );
    expect(screen.getByRole("link", { name: "Frauen" })).toHaveAttribute(
      "href",
      "/#frauen",
    );
    expect(
      within(screen.getByRole("navigation", { name: "Primary" })).getAllByRole(
        "link",
      ),
    ).toHaveLength(3);
    expect(
      within(screen.getByRole("main")).getByRole("link", { name: "Official races" }),
    ).toHaveAttribute("href", "/official");
    expect(screen.getByLabelText("Account")).toHaveTextContent("Leo K.");
    expect(screen.getByRole("button", { name: "Sign out" })).toHaveAttribute(
      "data-slot",
      "button",
    );
    expect(screen.getByRole("heading", { name: "Startlist" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Amateure" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Elite-Amateure" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Frauen" })).toBeInTheDocument();
  });

  it("keeps the header sticky and uses the club tokens", () => {
    expect(css).toMatch(/\.site-header\s*\{[^}]*position:\s*sticky/);
    expect(css).toContain("#ff4801");
    expect(css).toContain("#1c1a14");
    expect(css).toContain("#2c5e7a");
    expect(css).toContain("#f5f1e8");
    expect(css).toContain("Bricolage Grotesque");
    expect(css).toContain("Lato");
    const dark = css.slice(css.indexOf('[data-theme="dark"]'));
    expect(dark).toContain("#1c1a14");
    expect(dark).toContain("#f5f1e8");
    expect(dark).toContain("#9ec9e0");
    expect(dark).toContain("#ff4801");
    expect(css).toContain("var(--accent)");
    expect(css).toContain('[data-slot="button"]');
    expect(css).toContain('[data-slot="input"]');
    expect(css).toContain('[data-slot="password-input-control"]');
    expect(css).toContain("var(--cream)");
    expect(css).toContain("var(--ink)");
    expect(css).not.toMatch(/button,\s*input\s*\{/);
  });

  it("follows a scheme change while System stays selected", async () => {
    let matches = false;
    const listeners = new Set<() => void>();
    window.matchMedia = ((query: string) => ({
      get matches() {
        return matches;
      },
      media: query,
      addEventListener: (_event: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_event: string, listener: () => void) => listeners.delete(listener),
      dispatchEvent: () => false,
    })) as unknown as typeof window.matchMedia;

    renderLanding();
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("light"));
    matches = true;
    for (const listener of listeners) listener();
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("dark"));
    expect(screen.getByRole("radio", { name: "System" })).toBeChecked();
  });

  it("follows a dark system scheme until the user chooses", async () => {
    mockScheme(true);
    renderLanding();

    expect(screen.getByRole("radio", { name: "Light" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Dark" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "System" })).toBeInTheDocument();
    expect(screen.getByLabelText("Account")).toHaveTextContent("Leo K.");
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("dark"));
  });

  it("stores Dark and lets Light win over a dark scheme", async () => {
    mockScheme(true);
    renderLanding();
    fireEvent.click(screen.getByRole("radio", { name: "Dark" }));

    expect(localStorage.getItem("startlist-appearance")).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");

    fireEvent.click(screen.getByRole("radio", { name: "Light" }));
    expect(localStorage.getItem("startlist-appearance")).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("applies a stored dark choice on the next render", async () => {
    localStorage.setItem("startlist-appearance", "dark");
    renderLanding();
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("dark"));
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
  });
});

function mockScheme(matches: boolean) {
  const listeners = new Set<() => void>();
  window.matchMedia = ((query: string) => ({
    matches,
    media: query,
    addEventListener: (_event: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_event: string, listener: () => void) => listeners.delete(listener),
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

describe("appearance boot script", () => {
  it("is in the root layout before the body content", () => {
    const layout = readFileSync("app/layout.tsx", "utf8");
    expect(layout).toContain("appearanceBootScript");
    expect(layout).toContain("startlist-appearance");
    expect(layout.indexOf("appearanceBootScript")).toBeLessThan(layout.indexOf("<SiteHeader"));
  });
});
