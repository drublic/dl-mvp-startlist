import { Button } from "@ui-sdk/react/button";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import type { RaceRecord } from "@/lib/season";

type RaceAction = (formData: FormData) => void | Promise<void>;

export type StartgeldOnRace = {
  canRequest: boolean;
  existing: { amountLabel: string; status: "open" | "closed" } | null;
  requestAction: RaceAction;
};

export function RaceView({
  race,
  addAction,
  removeAction,
  startgeld,
}: {
  race: RaceRecord;
  addAction: RaceAction;
  removeAction: RaceAction;
  startgeld?: StartgeldOnRace;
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
                <Button type="submit">Remove {name}</Button>
              </form>
            )}
          </li>
        ))}
      </ol>
      {race.cancelled ? null : (
        <form action={addAction}>
          <Field>
            <FieldLabel>Rider name</FieldLabel>
            <Input name="name" />
          </Field>
          <input type="hidden" name="raceId" value={race.id} />
          <Button type="submit">Add</Button>
        </form>
      )}
      {startgeld?.existing ? (
        <p>
          Startgeld {startgeld.existing.amountLabel} {startgeld.existing.status}
        </p>
      ) : null}
      {startgeld?.canRequest && !race.cancelled && !startgeld.existing ? (
        <form action={startgeld.requestAction}>
          <Field>
            <FieldLabel>Amount</FieldLabel>
            <Input name="amount" />
          </Field>
          <input type="hidden" name="raceId" value={race.id} />
          <Button type="submit">Request Startgeld</Button>
        </form>
      ) : null}
    </main>
  );
}
