import { cookies } from "next/headers";
import { readSession, type CookieStore, type Session } from "@/lib/session";

export async function currentSession(): Promise<Session | null> {
  const jar = await cookies();
  return readSession(jar as Pick<CookieStore, "get">);
}
