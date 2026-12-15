import type { RaceRecord } from "@/lib/season";

type RaceAction = (formData: FormData) => void | Promise<void>;

export function RaceView({
  race,
  addAction,
  removeAction,
}: {
  race: RaceRecord;
  addAction: RaceAction;
  removeAction: RaceAction;
}) {
  return (
    <main className="page">
      <h1>{race.name}</h1>
      <p>{race.weekday}</p>
      <p>{race.date}</p>
      {race.meldeschluss ? <p>Meldeschluss {race.meldeschluss}</p> : null}
      {race.cancelled ? <p className="cancelled">Cancelled</p> : null}
      <p>
        Participants: <span>{race.riders.length}</span>
      </p>
      <ol className="rider-list">
        {race.riders.map((name) => (
          <li key={name}>
            <span>{name}</span>
            {race.cancelled ? null : (
              <form action={removeAction}>
                <input type="hidden" name="raceId" value={race.id} />
                <input type="hidden" name="name" value={name} />
                <button type="submit">Remove {name}</button>
              </form>
            )}
          </li>
        ))}
      </ol>
      {race.cancelled ? null : (
        <form action={addAction}>
          <label>
            Rider name
            <input name="name" />
          </label>
          <input type="hidden" name="raceId" value={race.id} />
          <button type="submit">Add</button>
        </form>
      )}
    </main>
  );
}
