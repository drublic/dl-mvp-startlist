const weekdayNames: Record<string, string> = {
  Mo: "Montag",
  Di: "Dienstag",
  Mi: "Mittwoch",
  Do: "Donnerstag",
  Fr: "Freitag",
  Sa: "Samstag",
  So: "Sonntag",
};

const weekdayToken = "Mo|Di|Mi|Do|Fr|Sa|So";

export type ParsedOfficialRace = {
  name: string;
  weekday: string;
  date: string;
  meldeschluss: string | null;
};

export function parseOfficialTable(html: string): ParsedOfficialRace[] {
  const races: ParsedOfficialRace[] = [];
  for (const row of html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const cells = [...row[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(
      (cell) => cellText(cell[1]),
    );
    if (cells.length < 6 || cells[0] === "Datum") continue;
    const datum = parseDatum(cells[0]);
    const name = cells[1];
    if (!datum || !name) continue;
    races.push({
      name,
      weekday: datum.weekday,
      date: datum.date,
      meldeschluss: parseMeldeschluss(cells[5] ?? ""),
    });
  }
  return races;
}

function parseDatum(datum: string): { weekday: string; date: string } | null {
  const match = datum.match(new RegExp(`^(${weekdayToken}),\\s*(.+)$`));
  if (!match) return null;
  const weekday = weekdayNames[match[1]];
  if (!weekday) return null;
  const date = match[2].replace(
    new RegExp(` bis (?:${weekdayToken}), `, "g"),
    " bis ",
  );
  return { weekday, date };
}

function parseMeldeschluss(value: string): string | null {
  return /^\d{2}\.\d{2}\.\d{4}$/.test(value) ? value : null;
}

function cellText(value: string): string {
  return value
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\u00ad/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
