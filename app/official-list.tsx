import { Button } from "@ui-sdk/react/button";
import Link from "next/link";
import type { OfficialRace } from "@/lib/official";

type ImportAction = (formData: FormData) => void | Promise<void>;

export function OfficialList({
  races,
  importFailed,
  importAction,
}: {
  races: OfficialRace[];
  importFailed: boolean;
  importAction: ImportAction;
}) {
  return (
    <main className="page">
      <h1>Official races</h1>
      <form action={importAction}>
        <Button type="submit">Import</Button>
      </form>
      {importFailed ? <p>Import failed</p> : null}
      <ol className="race-list">
        {races.map((race) => (
          <li key={race.id}>
            <Link href={`/official/${race.slug}`}>{race.name}</Link>
            <span>{race.weekday}</span>
            <span>{race.date}</span>
            {race.meldeschluss ? <span>Meldeschluss {race.meldeschluss}</span> : null}
          </li>
        ))}
      </ol>
    </main>
  );
}
