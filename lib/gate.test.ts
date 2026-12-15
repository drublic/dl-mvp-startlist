import { describe, expect, it } from "vitest";
import { gateDecision } from "./gate";
import { authenticate } from "./session";

const rider = authenticate("leo", "leo");
const admin = authenticate("admin", "admin");

describe("session gate", () => {
  it("sends a signed-out season request to login and keeps the wordmark public", () => {
    expect(gateDecision("/", null)).toBe("login");
    expect(gateDecision("/reimbursement", null)).toBe("login");
    expect(gateDecision("/races/amateure/rund-um-merken", null)).toBe("login");
    expect(gateDecision("/official", null)).toBe("login");
    expect(gateDecision("/official/some-race", null)).toBe("login");
    expect(gateDecision("/dsd-logo.png", null)).toBe("next");
    expect(gateDecision("/_next/static/chunk.js", null)).toBe("next");
  });

  it("sends a signed-in user away from the login screen", () => {
    expect(gateDecision("/login", rider)).toBe("home");
    expect(gateDecision("/login", null)).toBe("next");
  });

  it("keeps the reimbursement overview for the admin", () => {
    expect(gateDecision("/reimbursement", admin)).toBe("next");
    expect(gateDecision("/reimbursement", rider)).toBe("home");
  });
});
