"use server";

import { refresh } from "next/cache";
import { addRider, removeRider } from "@/lib/season";

export async function addRiderAction(formData: FormData) {
  addRider(String(formData.get("raceId") ?? ""), String(formData.get("name") ?? ""));
  refresh();
}

export async function removeRiderAction(formData: FormData) {
  removeRider(
    String(formData.get("raceId") ?? ""),
    String(formData.get("name") ?? ""),
  );
  refresh();
}
