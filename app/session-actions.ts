"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  authenticate,
  clearSession,
  writeSession,
  type CookieStore,
} from "@/lib/session";

export async function loginAction(formData: FormData) {
  const session = authenticate(
    String(formData.get("signInName") ?? ""),
    String(formData.get("password") ?? ""),
  );
  if (!session) redirect("/login");
  writeSession((await cookies()) as CookieStore, session);
  redirect("/");
}

export async function signOutAction() {
  clearSession((await cookies()) as CookieStore);
  redirect("/login");
}
