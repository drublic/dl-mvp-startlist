"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { importPublishedTable } from "@/lib/official";

const publishedList = "https://www.rad-net.de/rad-net-ausschreibungen.htm";

export async function importOfficialAction() {
  const result = await importPublishedTable(async () => {
    const response = await fetch(publishedList);
    if (!response.ok) throw new Error(`rad-net responded ${response.status}`);
    return response.text();
  });
  if (result === "failed") redirect("/official?import=failed");
  refresh();
  redirect("/official");
}
