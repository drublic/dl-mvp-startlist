import type { Session } from "@/lib/session";

export type GateDecision = "login" | "home" | "next";

export function gateDecision(pathname: string, session: Session | null): GateDecision {
  if (isPublicAsset(pathname)) return "next";
  if (pathname === "/login") return session ? "home" : "next";
  if (pathname === "/startgeld") return session ? "next" : "login";
  if (pathname === "/reimbursement") {
    if (!session) return "login";
    if (session.role !== "admin") return "home";
    return "next";
  }
  if (pathname === "/" || pathname.startsWith("/races/") || pathname.startsWith("/official")) {
    return session ? "next" : "login";
  }
  return "next";
}

function isPublicAsset(pathname: string): boolean {
  return (
    pathname.startsWith("/_next/") ||
    pathname === "/dsd-logo.png" ||
    pathname === "/favicon.ico"
  );
}
