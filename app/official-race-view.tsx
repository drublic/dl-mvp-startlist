import type { OfficialRace } from "@/lib/official";

export function OfficialRaceView({ race }: { race: OfficialRace }) {
  return (
    <main className="page">
      <h1>{race.name}</h1>
      <p>{race.weekday}</p>
      <p>{race.date}</p>
      {race.meldeschluss ? <p>Meldeschluss {race.meldeschluss}</p> : null}
      <p>
        Participants: <span>0</span>
      </p>
    </main>
  );
}
