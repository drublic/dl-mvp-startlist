import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { gateDecision } from "@/lib/gate";
import { COOKIE_NAME, open } from "@/lib/session";

export function proxy(request: NextRequest) {
  const session = open(request.cookies.get(COOKIE_NAME)?.value);
  const decision = gateDecision(request.nextUrl.pathname, session);
  if (decision === "login") {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (decision === "home") {
    return NextResponse.redirect(new URL("/", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|dsd-logo.png).*)"],
};
