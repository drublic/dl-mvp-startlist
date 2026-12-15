import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { closeStartgeldAction } from "@/app/startgeld-actions";
import { StartgeldOverview } from "@/app/startgeld-overview";
import { currentSession } from "@/lib/current-session";
import { gateDecision } from "@/lib/gate";
import { listStartgeld } from "@/lib/startgeld";

export default function ReimbursementPage() {
  return (
    <Suspense fallback={<p className="page">Loading…</p>}>
      <Overview />
    </Suspense>
  );
}

async function Overview() {
  const session = await currentSession();
  const decision = gateDecision("/reimbursement", session);
  if (decision === "login") redirect("/login");
  if (decision === "home") redirect("/");
  await connection();
  return (
    <StartgeldOverview requests={listStartgeld()} closeAction={closeStartgeldAction} />
  );
}
