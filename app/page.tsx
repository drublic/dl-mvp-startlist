import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Calendars } from "./calendars";
import { currentSession } from "@/lib/current-session";
import { gateDecision } from "@/lib/gate";
import { listCalendars } from "@/lib/season";

export default function Home() {
  return (
    <Suspense fallback={<p className="page">Loading the season…</p>}>
      <SeasonCalendars />
    </Suspense>
  );
}

async function SeasonCalendars() {
  const session = await currentSession();
  if (gateDecision("/", session) === "login") redirect("/login");
  await connection();
  return <Calendars categories={listCalendars()} />;
}
