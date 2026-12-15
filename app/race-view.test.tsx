import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
        <SiteHeader
          session={{ role: "rider", name: "Leo K." }}
          signOutAction={() => undefined}
        />
        <RaceView
          race={findRace("amateure", "Rund um Merken")}
          addAction={noop}
          removeAction={noop}
        />
      </>,
    );
    expect(screen.getByRole("img", { name: "DSD" })).toBeInTheDocument();
    expect(screen.getByLabelText("Account")).toHaveTextContent("Leo K.");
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

  it("keeps Merken's riders when the stored appearance is dark", async () => {
    localStorage.setItem("startlist-appearance", "dark");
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
    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("dark"));
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
    expect(screen.getByText("6")).toBeInTheDocument();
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

  it("submits a new rider name and a Startgeld amount", () => {
    const addAction = vi.fn();
    const requestAction = vi.fn();
    const race = findRace("amateure", "Rund um Merken");
    render(
      <RaceView
        race={race}
        addAction={addAction}
        removeAction={noop}
        startgeld={{ canRequest: true, existing: null, requestAction }}
      />,
    );

    fireEvent.change(screen.getByLabelText("Rider name"), { target: { value: "Leo K." } });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    const added = addAction.mock.calls[0]?.[0] as FormData;
    expect(added.get("name")).toBe("Leo K.");
    expect(added.get("raceId")).toBe(race.id);
    expect(screen.getByLabelText("Rider name")).toHaveAttribute("data-slot", "input");

    fireEvent.change(screen.getByLabelText("Amount"), { target: { value: "15" } });
    fireEvent.click(screen.getByRole("button", { name: "Request Startgeld" }));
    const requested = requestAction.mock.calls[0]?.[0] as FormData;
    expect(requested.get("amount")).toBe("15");
    expect(requested.get("raceId")).toBe(race.id);
  });
});
