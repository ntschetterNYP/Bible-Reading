// The one-year reading plan, transcribed from the printed sheet. Nov 9, 10 and 25 differ
// from it: the sheet skipped John 18-21 and Acts 18:12-19:10.
// An entry is either a passage, or [passage as printed, search query for the online Bible].
type Entry = string | [string, string];

const seq = (book: string, ranges: string): string[] =>
  ranges.split(" ").map((r) => `${book} ${r}`);

const MONTHS: [string, Entry[]][] = [
  [
    "January",
    [
      ...seq("Genesis", "1-2 3-5 6-9 10-11 12-15 16-19 20-22 23-26 27-29 30-32 33-36 37-39 40-42 43-46 47-50"),
      ...seq("Job", "1-4 5-7 8-10 11-13 14-17 18-20 21-24 25-27 28-31 32-34 35-37 38-42"),
      ...seq("Exodus", "1-4 5-7 8-10 11-13"),
    ],
  ],
  [
    "February",
    [
      ...seq("Exodus", "14-17 18-20 21-24 25-27 28-31 32-34 35-37 38-40"),
      ...seq("Leviticus", "1-4 5-7 8-10 11-13 14-16 17-19 20-23 24-27"),
      ...seq("Numbers", "1-3 4-6 7-10 11-14 15-17 18-20 21-24 25-27 28-30 31-33 34-36"),
      "Deuteronomy 1-3",
    ],
  ],
  [
    "March",
    [
      ...seq("Deuteronomy", "4-6 7-9 10-12 13-16 17-19 20-22 23-25 26-28 29-31 32-34"),
      ...seq("Joshua", "1-3 4-6 7-9 10-12 13-15 16-18 19-21 22-24"),
      ...seq("Judges", "1-4 5-8 9-12 13-15 16-18 19-21"),
      "Ruth 1-4",
      ...seq("1 Samuel", "1-3 4-7 8-10 11-13 14-16 17-20"),
    ],
  ],
  [
    "April",
    [
      ...seq("1 Samuel", "21-24 25-28 29-31"),
      ...seq("2 Samuel", "1-4 5-8 9-12 13-15 16-18 19-21 22-24"),
      ...seq("Psalms", "1-3 4-6 7-9 10-12 13-15 16-18 19-21 22-24 25-27 28-30 31-33 34-36 37-39 40-42 43-45 46-48 49-51 52-54 55-57 58-60"),
    ],
  ],
  [
    "May",
    [
      ...seq("Psalms", "61-63 64-66 67-69 70-72 73-75 76-78 79-81 82-84 85-87 88-90 91-93 94-96 97-99 100-102 103-105 106-108 109-111 112-114 115-118 119 120-123 124-126 127-129 130-132 133-135 136-138 139-141 142-144 145-147 148-150"),
      "1 Kings 1-4",
    ],
  ],
  [
    "June",
    [
      ...seq("Proverbs", "1-3 4-7 8-11 12-14 15-18 19-21 22-24 25-28 29-31"),
      ...seq("Ecclesiastes", "1-3 4-6 7-9 10-12"),
      ...seq("Song of Songs", "1-4 5-8"),
      ...seq("1 Kings", "5-7 8-10 11-13 14-16 17-19 20-22"),
      ...seq("2 Kings", "1-3 4-6 7-10"),
      ["2 Kings 11-14:20", "2 Kings 11:1-14:20"],
      "Joel 1-3",
      "2 Kings 14:21-25; Jonah 1-4",
      "2 Kings 14:26-29; Amos 1-3",
      "Amos 4-6",
      "Amos 7-9",
    ],
  ],
  [
    "July",
    [
      "2 Kings 15-17",
      ...seq("Hosea", "1-4 5-7 8-10 11-14"),
      "2 Kings 18-19",
      ...seq("Isaiah", "1-3 4-6 7-9 10-12 13-15 16-18 19-21 22-24 25-27 28-30 31-33 34-36 37-39 40-42 43-45 46-48 49-51 52-54 55-57 58-60 61-63 64-66"),
      "Micah 1-4",
      "Micah 5-7",
      "Nahum 1-3",
    ],
  ],
  [
    "August",
    [
      "2 Kings 20-21",
      "Zephaniah 1-3",
      "Habakkuk 1-3",
      "2 Kings 22-25",
      "Obadiah; Jeremiah 1-2",
      ...seq("Jeremiah", "3-5 6-8 9-12 13-16 17-20 21-23 24-26 27-29 30-32 33-36 37-39 40-42 43-46 47-49 50-52"),
      "Lamentations 1-5",
      ...seq("1 Chronicles", "1-3 4-6 7-9 10-13 14-16 17-19 20-23 24-26 27-29"),
      "2 Chronicles 1-3",
    ],
  ],
  [
    "September",
    [
      ...seq("2 Chronicles", "4-6 7-9 10-13 14-16 17-19 20-23 24-26 27-29 30-32 33-36"),
      ...seq("Ezekiel", "1-3 4-7 8-11 12-14 15-18 19-21 22-24 25-27 28-30 31-33 34-36 37-39 40-42 43-45 46-48"),
      ...seq("Daniel", "1-3 4-6 7-9 10-12"),
      "Esther 1-3",
    ],
  ],
  [
    "October",
    [
      "Esther 4-7",
      "Esther 8-10",
      "Ezra 1-4",
      "Haggai 1-2; Zechariah 1-2",
      ...seq("Zechariah", "3-6 7-10 11-14"),
      "Ezra 5-7",
      "Ezra 8-10",
      ...seq("Nehemiah", "1-3 4-6 7-9 10-13"),
      "Malachi 1-4",
      ...seq("Matthew", "1-4 5-7 8-11 12-15 16-19 20-22 23-25 26-28"),
      ...seq("Mark", "1-3 4-6 7-10 11-13 14-16"),
      ...seq("Luke", "1-3 4-6 7-9 10-13"),
    ],
  ],
  [
    "November",
    [
      ...seq("Luke", "14-17 18-21 22-24"),
      ...seq("John", "1-3 4-6 7-10 11-13 14-17 18-21"),
      ...seq("Acts", "1-5 6-9 10-12 13-14"),
      "James 1-2",
      "James 3-5",
      "Galatians 1-3",
      "Galatians 4-6",
      ["Acts 15-18:11", "Acts 15:1-18:11"],
      "1 Thessalonians 1-5",
      "2 Thessalonians 1-3",
      ...seq("1 Corinthians", "1-4 5-8 9-12 13-16"),
      "Acts 18:12-20:1",
      ...seq("2 Corinthians", "1-3 4-6 7-9 10-13"),
      "Acts 20:2; Romans 1-4",
    ],
  ],
  [
    "December",
    [
      ...seq("Romans", "5-8 9-11 12-16"),
      ["Acts 20:3-22", "Acts 20:3-22:30"],
      "Acts 23-25",
      "Acts 26-28",
      "Ephesians 1-3",
      "Ephesians 4-6",
      "Philippians 1-4",
      "Colossians 1-4",
      ...seq("Hebrews", "1-4 5-7 8-10 11-13"),
      "Philemon; 1 Peter 1-2",
      "1 Peter 3-5",
      "2 Peter 1-3",
      "1 Timothy 1-3",
      "1 Timothy 4-6",
      "Titus 1-3",
      "2 Timothy 1-4",
      "1 John 1-2",
      "1 John 3-5",
      ["2 & 3 John, Jude", "2 John; 3 John; Jude"],
      ...seq("Revelation", "1-3 4-6 7-9 10-12 13-15 16-18 19-22"),
    ],
  ],
];

export type PlanDay = {
  /** "MM-DD" — the key stored in the database. */
  key: string;
  month: number; // 1-12
  day: number;
  monthName: string;
  passage: string;
  url: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

export const PLAN: PlanDay[] = MONTHS.flatMap(([monthName, entries], m) =>
  entries.map((entry, d) => {
    const [passage, query] = typeof entry === "string" ? [entry, entry] : entry;
    return {
      key: `${pad(m + 1)}-${pad(d + 1)}`,
      month: m + 1,
      day: d + 1,
      monthName,
      passage: passage.replace(/(\d)-(\d)/g, "$1–$2"),
      url: `https://www.biblegateway.com/passage/?search=${encodeURIComponent(query)}&version=ESV`,
    };
  }),
);

export const PLAN_BY_KEY = new Map(PLAN.map((d) => [d.key, d]));
export const PLAN_INDEX = new Map(PLAN.map((d, i) => [d.key, i]));
export const MONTH_NAMES = MONTHS.map(([name]) => name);

export const dayKey = (month: number, day: number) => `${pad(month)}-${pad(day)}`;

/** Year and day key for "now" in a given IANA timezone (defaults to the device's). */
export function localToday(timeZone?: string, now = new Date()) {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).formatToParts(now);
  } catch {
    return localToday(undefined, now);
  }
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return { year: get("year"), key: dayKey(get("month"), get("day")) };
}

/**
 * Where "today" falls in the plan. Feb 29 has no reading, so it maps to
 * Feb 28's position with `reading: null`.
 */
export function planPosition(key: string) {
  const idx = PLAN_INDEX.get(key);
  if (idx !== undefined) return { index: idx, reading: PLAN[idx] };
  return { index: PLAN_INDEX.get("02-28")!, reading: null };
}

export function computeStats(done: ReadonlySet<string>, todayKey: string) {
  const { index, reading } = planPosition(todayKey);
  const todayDone = reading ? done.has(reading.key) : true;
  let i = todayDone ? index : index - 1;
  let streak = 0;
  while (i >= 0 && done.has(PLAN[i].key)) {
    streak++;
    i--;
  }
  const missed: PlanDay[] = [];
  const lastPast = reading ? index - 1 : index;
  for (let j = 0; j <= lastPast; j++) if (!done.has(PLAN[j].key)) missed.push(PLAN[j]);
  let completed = 0;
  for (const k of done) if (PLAN_INDEX.has(k)) completed++;
  return { completed, total: PLAN.length, streak, missed, todayDone: reading ? todayDone : false };
}
