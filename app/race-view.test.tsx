import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RaceView } from "./race-view";
import { SiteHeader } from "./site-header";
import { seedViews } from "@/lib/season";

vi.mock("next/image", () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    <span role="img" aria-label={alt} data-src={src} />
  ),
}));

const noop = vi.fn();

function findRace(categoryId: string, name: string) {
  const category = seedViews().find((item) => item.id === categoryId);
  const race = category?.races.find((item) => item.name === name);
  if (!race) throw new Error(`Missing ${name}`);
  return race;
}

describe("race view", () => {
  it("shows Merken's six riders, count, and deadline", () => {
    render(
      <>
        <SiteHeader />
        <RaceView
          race={findRace("amateure", "Rund um Merken")}
          addAction={noop}
          removeAction={noop}
        />
      </>,
    );
    expect(screen.getByRole("img", { name: "DSD" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Frauen" })).toHaveAttribute(
      "href",
      "/#frauen",
    );
    expect(screen.getByRole("link", { name: "Amateure" })).toHaveAttribute(
      "href",
      "/#amateure",
    );
    expect(screen.getByRole("link", { name: "Elite-Amateure" })).toHaveAttribute(
      "href",
      "/#elite-amateure",
    );
    for (const name of ["Jonas B.", "Tim R.", "Paul W.", "Alex M.", "Erik S.", "Max H."]) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    expect(screen.getByText("Participants:")).toBeInTheDocument();
    expect(screen.getByText("6")).toBeInTheDocument();
    expect(screen.getByText("Sonntag")).toBeInTheDocument();
    expect(screen.getByText("29.03.")).toBeInTheDocument();
    expect(screen.getByText("Meldeschluss 25.03.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove Max H." })).toBeInTheDocument();
  });

  it("shows Rheinbach as cancelled with no add or remove controls", () => {
    render(
      <RaceView
        race={findRace("amateure", "Rund in Rheinbach — cancelled")}
        addAction={noop}
        removeAction={noop}
      />,
    );
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /remove/i })).not.toBeInTheDocument();
  });
});
