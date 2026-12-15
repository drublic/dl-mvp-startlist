import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { seedCategories } from "@/lib/inventory";
import { getRace } from "@/lib/season";
import { raceSlug } from "@/lib/slug";
import { addRiderAction, removeRiderAction } from "@/app/race-actions";
import { RaceView } from "@/app/race-view";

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
  await connection();
  const { category, race: slug } = await params;
  const race = getRace(category, slug);
  if (!race) notFound();
  return (
    <RaceView
      race={race}
      addAction={addRiderAction}
      removeAction={removeRiderAction}
    />
  );
}
