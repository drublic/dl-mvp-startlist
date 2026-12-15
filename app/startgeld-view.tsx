import type { StartgeldRequest } from "@/lib/startgeld";

export function StartgeldList({ requests }: { requests: StartgeldRequest[] }) {
  return (
    <main className="page">
      <h1>Startgeld</h1>
      <ul>
        {requests.map((request) => (
          <li key={request.id}>
            {request.categoryName} {request.raceName} {request.amountLabel}{" "}
            {request.status}
          </li>
        ))}
      </ul>
    </main>
  );
}
