"use server";

import { refresh } from "next/cache";
import { currentSession } from "@/lib/current-session";
import { closeStartgeld, requestStartgeld } from "@/lib/startgeld";

export async function requestStartgeldAction(formData: FormData) {
  const session = await currentSession();
  if (!session || session.role !== "rider") return;
  requestStartgeld(
    session.name,
    String(formData.get("raceId") ?? ""),
    String(formData.get("amount") ?? ""),
  );
  refresh();
}

export async function closeStartgeldAction(formData: FormData) {
  const session = await currentSession();
  if (!session || session.role !== "admin") return;
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  closeStartgeld(id);
  refresh();
}
