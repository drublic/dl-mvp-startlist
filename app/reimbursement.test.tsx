import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StartgeldOverview } from "./startgeld-overview";
import { gateDecision } from "@/lib/gate";
import { authenticate } from "@/lib/session";

describe("reimbursement overview", () => {
  it("shows an empty Startgeld page to the admin and refuses everyone else", () => {
    render(<StartgeldOverview />);
    expect(screen.getByRole("heading", { name: "Startgeld" })).toBeInTheDocument();
    expect(screen.queryByText("Jonas B.")).not.toBeInTheDocument();
    expect(screen.queryByText(/€/)).not.toBeInTheDocument();

    const admin = authenticate("admin", "admin");
    const rider = authenticate("leo", "leo");
    expect(gateDecision("/reimbursement", admin)).toBe("next");
    expect(gateDecision("/reimbursement", rider)).toBe("home");
    expect(gateDecision("/reimbursement", null)).toBe("login");
  });
});
