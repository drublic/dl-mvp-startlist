import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Calendars } from "./calendars";
import { SiteHeader } from "./site-header";
import { seedViews } from "@/lib/season";

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    <span role="img" aria-label={alt} data-src={src} />
  ),
}));

const css = readFileSync("app/globals.css", "utf8");

function renderLanding() {
  return render(
    <>
      <SiteHeader />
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
    expect(screen.getByLabelText("Account")).toHaveTextContent("Not signed in");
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
  });
});
