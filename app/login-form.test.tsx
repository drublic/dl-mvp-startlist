import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { LoginForm } from "./login-form";
import { gateDecision } from "@/lib/gate";
import { authenticate } from "@/lib/session";

describe("login screen", () => {
  it("submits a sign-in name and password and shows no race names", () => {
    const action = vi.fn();
    render(<LoginForm action={action} />);

    fireEvent.change(screen.getByLabelText("Sign-in name"), { target: { value: "leo" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "rider" } });
    fireEvent.submit(screen.getByRole("form", { name: "Sign in" }));

    expect(action).toHaveBeenCalledTimes(1);
    const data = action.mock.calls[0]?.[0] as FormData;
    expect(data.get("signInName")).toBe("leo");
    expect(data.get("password")).toBe("rider");
    expect(screen.getByLabelText("Sign-in name")).toHaveAttribute("data-slot", "input");
    expect(screen.getByLabelText("Password").closest("[data-slot='password-input']")).not.toBeNull();
    expect(screen.queryByText("Rund um Merken")).not.toBeInTheDocument();
    expect(authenticate("leo", "rider")).toBeNull();
    expect(gateDecision("/login", authenticate("leo", "leo"))).toBe("home");
  });
});
