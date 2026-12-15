import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Home from "./page";
import { SiteHeader } from "./site-header";

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    <span role="img" aria-label={alt} data-src={src} />
  ),
}));

const css = readFileSync("app/globals.css", "utf8");

function renderShell() {
  return render(
    <>
      <SiteHeader />
      <Home />
    </>,
  );
}

describe("app shell", () => {
  it("shows the club header and an empty landing", () => {
    renderShell();

    const wordmark = screen.getByRole("img", { name: "DSD" });
    expect(wordmark).toHaveAttribute("data-src", "/dsd-logo.png");
    expect(screen.getByRole("navigation", { name: "Primary" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "#home");
    expect(screen.getByLabelText("Account")).toHaveTextContent("Not signed in");
    expect(screen.getByRole("heading", { name: "Startlist" })).toBeInTheDocument();
    expect(screen.getByText(/season list is empty/i)).toBeInTheDocument();
    expect(screen.queryByText(/meldeschluss/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/amateure/i)).not.toBeInTheDocument();
  });

  it("keeps the header sticky and uses the club tokens", () => {
    expect(css).toMatch(/\.site-header\s*\{[^}]*position:\s*sticky/);
    expect(css).toContain("#ff4801");
    expect(css).toContain("#1c1a14");
    expect(css).toContain("#2c5e7a");
    expect(css).toContain("#f5f1e8");
    expect(css).toContain("Bricolage Grotesque");
    expect(css).toContain("Lato");
  });
});
