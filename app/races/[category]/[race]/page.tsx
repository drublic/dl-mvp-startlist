import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { currentSession } from "@/lib/current-session";
import { gateDecision } from "@/lib/gate";
import { seedCategories } from "@/lib/inventory";
import { getRace } from "@/lib/season";
import { raceSlug } from "@/lib/slug";
import { addRiderAction, removeRiderAction } from "@/app/race-actions";
import { requestStartgeldAction } from "@/app/startgeld-actions";
import { RaceView } from "@/app/race-view";
import { listStartgeldForRider } from "@/lib/startgeld";

export function generateStaticParams() {
  return seedCategories.flatMap((category) =>
    category.races.map((race) => ({
      category: category.id,
      race: raceSlug(race.name),
    })),
  );
}

export default function Page({
  params,
}: {
  params: Promise<{ category: string; race: string }>;
}) {
  return (
    <Suspense fallback={<p className="page">Loading the start list…</p>}>
      <RacePage params={params} />
    </Suspense>
  );
}

async function RacePage({
  params,
}: {
  params: Promise<{ category: string; race: string }>;
}) {
  const session = await currentSession();
  const { category, race: slug } = await params;
  if (gateDecision(`/races/${category}/${slug}`, session) === "login") redirect("/login");
  await connection();
  const race = getRace(category, slug);
  if (!race) notFound();
  const existing = session
    ? (listStartgeldForRider(session.name).find((request) => request.raceId === race.id) ??
      null)
    : null;
  const canRequest =
    session?.role === "rider" &&
    !race.cancelled &&
    race.riders.includes(session.name) &&
    !existing;
  return (
    <RaceView
      race={race}
      addAction={addRiderAction}
      removeAction={removeRiderAction}
      startgeld={{
        canRequest,
        existing: existing
          ? { amountLabel: existing.amountLabel, status: existing.status }
          : null,
        requestAction: requestStartgeldAction,
      }}
    />
  );
}
