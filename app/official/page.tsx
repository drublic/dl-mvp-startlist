import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { importOfficialAction } from "@/app/official-actions";
import { OfficialList } from "@/app/official-list";
import { currentSession } from "@/lib/current-session";
import { gateDecision } from "@/lib/gate";
import { listOfficialRaces } from "@/lib/official";

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ import?: string }>;
}) {
  return (
    <Suspense fallback={<p className="page">Loading official races…</p>}>
      <OfficialPage searchParams={searchParams} />
    </Suspense>
  );
}

async function OfficialPage({
  searchParams,
}: {
  searchParams: Promise<{ import?: string }>;
}) {
  const session = await currentSession();
  if (gateDecision("/official", session) === "login") redirect("/login");
  await connection();
  const params = await searchParams;
  return (
    <OfficialList
      races={listOfficialRaces()}
      importFailed={params.import === "failed"}
      importAction={importOfficialAction}
    />
  );
}
