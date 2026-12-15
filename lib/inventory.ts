export const cancelledMark = "— cancelled";

export type SeedRace = {
  name: string;
  weekday: string;
  date: string;
  meldeschluss: string | null;
  riders: string[];
};

export type SeedCategory = {
  id: string;
  name: string;
  races: SeedRace[];
};

export const seedCategories: SeedCategory[] = [
  {
    id: "amateure",
    name: "Amateure",
    races: [
      {
        name: "12. Herforder Frühjahrspreis",
        weekday: "Sonntag",
        date: "15.03.",
        meldeschluss: "08.03.",
        riders: ["Jonas B.", "Tim R."],
      },
      {
        name: "Werne Frühjahrs Cup",
        weekday: "Samstag",
        date: "21.03.",
        meldeschluss: "16.03.",
        riders: ["Paul W."],
      },
      {
        name: "Olfener Frühjahrs Cup",
        weekday: "Sonntag",
        date: "22.03.",
        meldeschluss: "16.03.",
        riders: ["Erik S."],
      },
      {
        name: "Rund um Merken",
        weekday: "Sonntag",
        date: "29.03.",
        meldeschluss: "25.03.",
        riders: ["Jonas B.", "Tim R.", "Paul W.", "Alex M.", "Erik S.", "Max H."],
      },
      {
        name: "Großer Osterpreis von Ahrweiler",
        weekday: "Montag",
        date: "06.04.",
        meldeschluss: "03.04.",
        riders: ["Jonas B.", "Paul W.", "Max H."],
      },
      {
        name: "Rund in Fischeln",
        weekday: "Sonntag",
        date: "26.04.",
        meldeschluss: "24.04.",
        riders: ["Jonas B.", "Tim R.", "Alex M.", "Erik S.", "Paul W."],
      },
      {
        name: "75. Rund in Refrath",
        weekday: "Donnerstag",
        date: "14.05.",
        meldeschluss: "10.05.",
        riders: ["Jonas B.", "Tim R.", "Alex M.", "Max H."],
      },
      {
        name: "Rund in Rheinbach — cancelled",
        weekday: "Sonntag",
        date: "28.06.",
        meldeschluss: null,
        riders: [],
      },
      {
        name: "Rund um die Kö (Düsseldorf)",
        weekday: "Sonntag",
        date: "09.08.",
        meldeschluss: null,
        riders: ["Jonas B.", "Paul W.", "Erik S.", "Max H."],
      },
      {
        name: "Poller Wiesen Crit Köln",
        weekday: "Sonntag",
        date: "20.09.",
        meldeschluss: null,
        riders: ["Jonas B.", "Tim R.", "Alex M.", "Paul W.", "Erik S."],
      },
    ],
  },
  {
    id: "elite-amateure",
    name: "Elite-Amateure",
    races: [
      {
        name: "12. Herforder Frühjahrspreis",
        weekday: "Sonntag",
        date: "15.03.",
        meldeschluss: "08.03.",
        riders: [],
      },
      {
        name: "Rund um Merken",
        weekday: "Sonntag",
        date: "29.03.",
        meldeschluss: "25.03.",
        riders: ["Alex M."],
      },
      {
        name: "75. Rund in Refrath",
        weekday: "Donnerstag",
        date: "14.05.",
        meldeschluss: "10.05.",
        riders: ["Alex M.", "Ben F."],
      },
      {
        name: "Rund um die Kö (Düsseldorf)",
        weekday: "Sonntag",
        date: "09.08.",
        meldeschluss: null,
        riders: [],
      },
    ],
  },
  {
    id: "frauen",
    name: "Frauen",
    races: [
      {
        name: "12. Herforder Frühjahrspreis (Frauen)",
        weekday: "Sonntag",
        date: "15.03.",
        meldeschluss: "08.03.",
        riders: ["Lea K.", "Mira S."],
      },
      {
        name: "Werne Frühjahrs Cup (Frauen)",
        weekday: "Samstag",
        date: "21.03.",
        meldeschluss: "16.03.",
        riders: ["Nora H."],
      },
      {
        name: "Rund um Merken (Frauen)",
        weekday: "Sonntag",
        date: "29.03.",
        meldeschluss: "25.03.",
        riders: ["Lea K.", "Mira S.", "Nora H.", "Sara W."],
      },
      {
        name: "Großer Osterpreis von Ahrweiler (Frauen)",
        weekday: "Montag",
        date: "06.04.",
        meldeschluss: "03.04.",
        riders: ["Lea K.", "Nora H.", "Anna P."],
      },
      {
        name: "75. Rund in Refrath (Frauen)",
        weekday: "Donnerstag",
        date: "14.05.",
        meldeschluss: "10.05.",
        riders: ["Lea K.", "Mira S.", "Sara W."],
      },
      {
        name: "Rund in Rheinbach (Frauen) — cancelled",
        weekday: "Sonntag",
        date: "28.06.",
        meldeschluss: null,
        riders: [],
      },
      {
        name: "Rund um die Kö Düsseldorf (Frauen)",
        weekday: "Sonntag",
        date: "09.08.",
        meldeschluss: null,
        riders: ["Lea K.", "Nora H.", "Mira S.", "Anna P."],
      },
      {
        name: "Poller Wiesen Crit Köln (Frauen)",
        weekday: "Sonntag",
        date: "20.09.",
        meldeschluss: null,
        riders: ["Mira S.", "Sara W.", "Anna P."],
      },
    ],
  },
];
