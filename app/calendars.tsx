import Link from "next/link";
import type { CategoryRecord } from "@/lib/season";

export function Calendars({ categories }: { categories: CategoryRecord[] }) {
  return (
    <main className="page">
      <h1>Startlist</h1>
      <p>
        <Link href="/official">Official races</Link>
      </p>
      {categories.map((category) => (
        <section
          key={category.id}
          id={category.id}
          className="calendar"
          aria-labelledby={`${category.id}-title`}
        >
          <h2 id={`${category.id}-title`}>{category.name}</h2>
          <ol className="race-list">
            {category.races.map((race) => (
              <li key={race.id}>
                <Link href={`/races/${race.categoryId}/${race.slug}`}>
                  {race.name}
                </Link>
                <span>{race.weekday}</span>
                <span>{race.date}</span>
                {race.meldeschluss ? (
                  <span>Meldeschluss {race.meldeschluss}</span>
                ) : null}
                {race.cancelled ? <span className="cancelled">Cancelled</span> : null}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </main>
  );
}
