import { createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE_NAME = "startlist_session";

const SECRET = "startlist-local-club-login";

export type Session = {
  role: "rider" | "admin";
  name: string;
};

type Account = Session & {
  signInName: string;
  password: string;
};

const accounts: Account[] = [
  { signInName: "leo", password: "leo", role: "rider", name: "Leo K." },
  { signInName: "admin", password: "admin", role: "admin", name: "Club admin" },
];

export type CookieStore = {
  get(name: string): { value: string } | undefined;
  set(
    name: string,
    value: string,
    options: { httpOnly: true; sameSite: "lax"; path: "/" },
  ): void;
  delete(name: string): void;
};

export function authenticate(signInName: string, password: string): Session | null {
  const account = accounts.find(
    (item) => item.signInName === signInName && item.password === password,
  );
  if (!account) return null;
  return { role: account.role, name: account.name };
}

export function seal(session: Session): string {
  const body = Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
  return `${body}.${sign(body)}`;
}

export function open(token: string | undefined | null): Session | null {
  if (!token) return null;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const mac = token.slice(dot + 1);
  const expected = sign(body);
  const actual = Buffer.from(mac);
  const wanted = Buffer.from(expected);
  if (actual.length !== wanted.length || !timingSafeEqual(actual, wanted)) return null;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!isSession(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export const sessionCookie = COOKIE_NAME;

export function sealSession(session: Session): string {
  return seal(session);
}

export function readSession(jar: Pick<CookieStore, "get">): Session | null;
export function readSession(): Promise<Session | null>;
export function readSession(
  jar?: Pick<CookieStore, "get">,
): Session | null | Promise<Session | null> {
  if (jar) return open(jar.get(COOKIE_NAME)?.value);
  return readCookieSession();
}

export function gateStartgeldList(session: Session | null): "login" | "next" {
  return session ? "next" : "login";
}

async function readCookieSession(): Promise<Session | null> {
  const { cookies } = await import("next/headers");
  const jar = await cookies();
  return open(jar.get(COOKIE_NAME)?.value);
}

export function writeSession(jar: Pick<CookieStore, "set">, session: Session): void {
  jar.set(COOKIE_NAME, seal(session), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
}

export function clearSession(jar: Pick<CookieStore, "delete">): void {
  jar.delete(COOKIE_NAME);
}

function sign(body: string): string {
  return createHmac("sha256", SECRET).update(body).digest("base64url");
}

function isSession(value: unknown): value is Session {
  if (!value || typeof value !== "object") return false;
  const record = value as { role?: unknown; name?: unknown };
  return (
    (record.role === "rider" || record.role === "admin") &&
    typeof record.name === "string" &&
    record.name.length > 0
  );
}
