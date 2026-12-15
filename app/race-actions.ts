"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { currentSession } from "@/lib/current-session";
import { addRider, removeRider } from "@/lib/season";

export async function addRiderAction(formData: FormData) {
  if (!(await currentSession())) redirect("/login");
  addRider(String(formData.get("raceId") ?? ""), String(formData.get("name") ?? ""));
  refresh();
}

export async function removeRiderAction(formData: FormData) {
  if (!(await currentSession())) redirect("/login");
  removeRider(
    String(formData.get("raceId") ?? ""),
    String(formData.get("name") ?? ""),
  );
  refresh();
}
