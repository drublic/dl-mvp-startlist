import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { OfficialRaceView } from "@/app/official-race-view";
import { currentSession } from "@/lib/current-session";
import { gateDecision } from "@/lib/gate";
import { getOfficialRace } from "@/lib/official";

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<p className="page">Loading the race…</p>}>
      <OfficialRacePage params={params} />
    </Suspense>
  );
}

async function OfficialRacePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const session = await currentSession();
  const { slug } = await params;
  if (gateDecision(`/official/${slug}`, session) === "login") redirect("/login");
  await connection();
  const race = getOfficialRace(slug);
  if (!race) notFound();
  return <OfficialRaceView race={race} />;
}
