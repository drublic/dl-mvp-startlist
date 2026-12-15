import { Button } from "@ui-sdk/react/button";
import type { StartgeldRequest } from "@/lib/startgeld";

type CloseAction = (formData: FormData) => void | Promise<void>;

export function StartgeldOverview({
  requests = [],
  closeAction,
}: {
  requests?: StartgeldRequest[];
  closeAction?: CloseAction;
}) {
  return (
    <main className="page">
      <h1>Startgeld</h1>
      {requests.length === 0 ? <p>No requests</p> : null}
      <ul>
        {requests.map((request) => (
          <li key={request.id}>
            {request.riderName} {request.raceName} {request.amountLabel} {request.status}
            {request.status === "open" && closeAction ? (
              <form action={closeAction}>
                <input type="hidden" name="id" value={request.id} />
                <Button type="submit">Close</Button>
              </form>
            ) : null}
          </li>
        ))}
      </ul>
    </main>
  );
}
