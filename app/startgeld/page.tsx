import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { currentSession } from "@/lib/current-session";
import { gateDecision } from "@/lib/gate";
import { listStartgeldForRider } from "@/lib/startgeld";
import { StartgeldList } from "@/app/startgeld-view";

export default function Page() {
  return (
    <Suspense fallback={<p className="page">Loading Startgeld…</p>}>
      <StartgeldPage />
    </Suspense>
  );
}

async function StartgeldPage() {
  await connection();
  const session = await currentSession();
  if (gateDecision("/startgeld", session) === "login") redirect("/login");
  return <StartgeldList requests={listStartgeldForRider(session!.name)} />;
}
