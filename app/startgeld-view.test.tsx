import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RaceView } from "./race-view";
import { StartgeldList } from "./startgeld-view";
import { StartgeldOverview } from "./startgeld-overview";
import { seedViews } from "@/lib/season";
import { gateDecision } from "@/lib/gate";
import { authenticate } from "@/lib/session";
import type { StartgeldRequest } from "@/lib/startgeld";

const noop = vi.fn();

function findRace(categoryId: string, name: string) {
  const category = seedViews().find((item) => item.id === categoryId);
  const race = category?.races.find((item) => item.name === name);
  if (!race) throw new Error(`Missing ${name}`);
  return race;
}

const leoRequest: StartgeldRequest = {
  id: 1,
  riderName: "Leo K.",
  raceId: "amateure/rund-um-merken",
  raceName: "Rund um Merken",
  categoryName: "Amateure",
  amountCents: 1500,
  amountLabel: "15,00 €",
  status: "open",
};

const jonasRequest: StartgeldRequest = {
  ...leoRequest,
  id: 2,
  riderName: "Jonas B.",
  amountCents: 1200,
  amountLabel: "12,00 €",
};

describe("startgeld views", () => {
  it("offers the request form only when Leo K. can ask", () => {
    const merken = findRace("amateure", "Rund um Merken");
    const withLeo = { ...merken, riders: [...merken.riders, "Leo K."] };
    render(
      <RaceView
        race={withLeo}
        addAction={noop}
        removeAction={noop}
        startgeld={{ canRequest: true, existing: null, requestAction: noop }}
      />,
    );
    expect(screen.getByRole("button", { name: "Request Startgeld" })).toBeInTheDocument();
    expect(screen.getByText("7")).toBeInTheDocument();
  });

  it("withholds the form when Leo K. is absent or the race is cancelled", () => {
    const merken = findRace("amateure", "Rund um Merken");
    const { rerender } = render(
      <RaceView
        race={merken}
        addAction={noop}
        removeAction={noop}
        startgeld={{ canRequest: false, existing: null, requestAction: noop }}
      />,
    );
    expect(screen.queryByRole("button", { name: "Request Startgeld" })).not.toBeInTheDocument();

    const rheinbach = findRace("amateure", "Rund in Rheinbach — cancelled");
    rerender(
      <RaceView
        race={{ ...rheinbach, riders: ["Leo K."] }}
        addAction={noop}
        removeAction={noop}
        startgeld={{ canRequest: true, existing: null, requestAction: noop }}
      />,
    );
    expect(screen.getByText("Cancelled")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Request Startgeld" })).not.toBeInTheDocument();
  });

  it("shows an existing request and no second form", () => {
    const merken = findRace("amateure", "Rund um Merken");
    render(
      <RaceView
        race={{ ...merken, riders: [...merken.riders, "Leo K."] }}
        addAction={noop}
        removeAction={noop}
        startgeld={{
          canRequest: false,
          existing: { amountLabel: "15,00 €", status: "open" },
          requestAction: noop,
        }}
      />,
    );
    expect(screen.getByText(/15,00 €/)).toBeInTheDocument();
    expect(screen.getByText(/open/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Request Startgeld" })).not.toBeInTheDocument();
  });

  it("shows Leo K. his own request and not Jonas B.", () => {
    render(<StartgeldList requests={[leoRequest]} />);
    expect(screen.getByText(/15,00 €/)).toBeInTheDocument();
    expect(screen.getByText(/Rund um Merken/)).toBeInTheDocument();
    expect(screen.queryByText(/Jonas B\./)).not.toBeInTheDocument();
    expect(screen.queryByText(/12,00 €/)).not.toBeInTheDocument();
  });

  it("shows the admin overview, including an empty one", () => {
    const { rerender } = render(
      <StartgeldOverview requests={[]} closeAction={noop} />,
    );
    expect(screen.getByRole("heading", { name: "Startgeld" })).toBeInTheDocument();
    expect(screen.queryByText(/Leo K\./)).not.toBeInTheDocument();
    expect(screen.queryByText(/Rund um Merken/)).not.toBeInTheDocument();
    expect(screen.queryByText(/15,00 €/)).not.toBeInTheDocument();

    const closeAction = vi.fn();
    rerender(<StartgeldOverview requests={[leoRequest, jonasRequest]} closeAction={closeAction} />);
    expect(document.body.textContent).toMatch(/Leo K\.\s*Rund um Merken\s*15,00 €\s*open/);
    expect(document.body.textContent).toMatch(/Jonas B\.\s*Rund um Merken\s*12,00 €\s*open/);
    fireEvent.click(screen.getAllByRole("button", { name: "Close" })[0]!);
    const closed = closeAction.mock.calls[0]?.[0] as FormData;
    expect(closed.get("id")).toBe(String(leoRequest.id));
  });

  it("sends a signed-out visitor to login and a rider away from the overview", () => {
    expect(gateDecision("/startgeld", null)).toBe("login");
    expect(gateDecision("/reimbursement", null)).toBe("login");
    expect(gateDecision("/reimbursement", authenticate("leo", "leo"))).toBe("home");
    expect(gateDecision("/reimbursement", authenticate("admin", "admin"))).toBe("next");
  });
});
