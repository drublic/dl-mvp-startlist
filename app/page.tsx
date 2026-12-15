import { Suspense } from "react";
import { connection } from "next/server";
import { Calendars } from "./calendars";
import { listCalendars } from "@/lib/season";

export default function Home() {
  return (
    <Suspense fallback={<p className="page">Loading the season…</p>}>
      <SeasonCalendars />
    </Suspense>
  );
}

async function SeasonCalendars() {
  await connection();
  return <Calendars categories={listCalendars()} />;
}
