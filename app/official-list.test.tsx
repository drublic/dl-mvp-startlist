import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { OfficialList } from "./official-list";
import { OfficialRaceView } from "./official-race-view";
import type { OfficialRace } from "@/lib/official";

const cross: OfficialRace = {
  id: "official/cross",
  slug: "cross",
  name: "2. Weihnachts-Stadion-Cross Nienhagen - 5. Lauf CX-Cup NDS Finale",
  weekday: "Samstag",
  date: "19.12.2026 bis 19.12.2026",
  meldeschluss: "14.12.2026",
};

const buettgen: OfficialRace = {
  id: "official/buettgen",
  slug: "buettgen",
  name: "Winterbahnmeisterschaft Büttgen 2026 p/b Broich Catering",
  weekday: "Samstag",
  date: "19.12.2026 bis 20.12.2026",
  meldeschluss: "05.12.2026",
};

const cottbus: OfficialRace = {
  id: "official/cottbus",
  slug: "cottbus",
  name: "MTB Rennen 'Rund um den Madlower Badesee' Cottbus",
  weekday: "Sonntag",
  date: "03.01.2027",
  meldeschluss: null,
};

async function unusedImport() {}

function row(name: string) {
  const link = screen.getByRole("link", { name });
  const item = link.closest("li");
  if (!item) throw new Error(`No row for ${name}`);
  return within(item);
}

describe("official list", () => {
  it("shows imported rows in order without a cancelled label", () => {
    render(
      <OfficialList
        races={[cross, buettgen, cottbus]}
        importFailed={false}
        importAction={unusedImport}
      />,
    );
    const titles = screen.getAllByRole("link").map((link) => link.textContent);
    expect(titles).toEqual([cross.name, buettgen.name, cottbus.name]);
    expect(row(cross.name).getByText("Samstag")).toBeInTheDocument();
    expect(row(cross.name).getByText("19.12.2026 bis 19.12.2026")).toBeInTheDocument();
    const deadline = row(buettgen.name).getByText("Meldeschluss 05.12.2026");
    expect(deadline.closest("a")).toBeNull();
    expect(row(cottbus.name).queryByText(/meldeschluss/i)).not.toBeInTheDocument();
    expect(screen.queryByText("Cancelled")).not.toBeInTheDocument();
  });

  it("shows no titles before an import", () => {
    const importAction = vi.fn();
    render(
      <OfficialList races={[]} importFailed={false} importAction={importAction} />,
    );
    expect(screen.getByRole("heading", { name: "Official races" })).toBeInTheDocument();
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "Import" }));
    expect(importAction).toHaveBeenCalledTimes(1);
  });

  it("keeps the stored title when the import failed", () => {
    render(
      <OfficialList
        races={[buettgen]}
        importFailed
        importAction={unusedImport}
      />,
    );
    expect(screen.getByText("Import failed")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: buettgen.name })).toBeInTheDocument();
  });
});

describe("official race", () => {
  it("shows Büttgen with no riders and no add or remove", () => {
    render(<OfficialRaceView race={buettgen} />);
    expect(screen.getByRole("heading", { name: buettgen.name })).toBeInTheDocument();
    expect(screen.getByText("Samstag")).toBeInTheDocument();
    expect(screen.getByText("19.12.2026 bis 20.12.2026")).toBeInTheDocument();
    expect(screen.getByText("Meldeschluss 05.12.2026")).toBeInTheDocument();
    expect(screen.getByText("0")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /remove/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  });
});
