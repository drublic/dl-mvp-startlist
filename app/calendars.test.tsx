import { render, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Calendars } from "./calendars";
import { seedViews } from "@/lib/season";

const categories = seedViews();

function row(href: string) {
  const link = document.querySelector(`a[href="${href}"]`);
  if (!link) throw new Error(`No link for ${href}`);
  const item = link.closest("li");
  if (!item) throw new Error(`No row for ${href}`);
  return within(item);
}

describe("category calendars", () => {
  it("shows Merken's deadline and links it to the start list", () => {
    render(<Calendars categories={categories} />);
    const merken = row("/races/amateure/rund-um-merken");
    expect(merken.getByText("Sonntag")).toBeInTheDocument();
    expect(merken.getByText("29.03.")).toBeInTheDocument();
    expect(merken.getByText("Meldeschluss 25.03.")).toBeInTheDocument();
  });

  it("lists Kö without a deadline", () => {
    render(<Calendars categories={categories} />);
    const ko = row("/races/amateure/rund-um-die-ko-dusseldorf");
    expect(ko.queryByText(/meldeschluss/i)).not.toBeInTheDocument();
  });

  it("shows both cancelled Rheinbach races", () => {
    render(<Calendars categories={categories} />);
    const amateur = row("/races/amateure/rund-in-rheinbach-cancelled");
    expect(amateur.getByText("Cancelled")).toBeInTheDocument();
    const frauen = row("/races/frauen/rund-in-rheinbach-frauen-cancelled");
    expect(frauen.getByText("Cancelled")).toBeInTheDocument();
  });
});
