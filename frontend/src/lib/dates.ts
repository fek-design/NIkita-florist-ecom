// Dates as customers read them, always in Danish time.
const ZONE = "Europe/Copenhagen";

/** Today in Denmark as YYYY-MM-DD. */
export function danishToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** "tir. 24. nov." */
export function shortDate(date: string): string {
  return new Intl.DateTimeFormat("da-DK", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

/** "tirsdag 24. november" */
export function longDate(date: string): string {
  return new Intl.DateTimeFormat("da-DK", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${date}T12:00:00Z`));
}

const DAYS = [
  "",
  "mandag",
  "tirsdag",
  "onsdag",
  "torsdag",
  "fredag",
  "lørdag",
  "søndag",
];

/** [1,2,3,4,5,6] → "mandag til lørdag"; gaps are listed: "mandag, onsdag og fredag". */
export function weekdaysInWords(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  const consecutive = sorted.every(
    (d, i) => i === 0 || d === sorted[i - 1]! + 1,
  );
  if (sorted.length > 2 && consecutive) {
    return `${DAYS[sorted[0]!]} til ${DAYS[sorted.at(-1)!]}`;
  }
  const names = sorted.map((d) => DAYS[d]!);
  return names.length > 1
    ? `${names.slice(0, -1).join(", ")} og ${names.at(-1)}`
    : (names[0] ?? "");
}

/**
 * The days of one month for the date calendar (storefront-polish), as weeks
 * from Monday to Sunday. Days outside the month are null, so every week has
 * seven cells and the grid keeps its shape. `month` is 1–12.
 */
export function monthGrid(year: number, month: number): (string | null)[][] {
  const first = new Date(Date.UTC(year, month - 1, 1));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday = 0
  const cells: (string | null)[] = Array(lead).fill(null);
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(
      `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
    );
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** The month after (or before, with -1) a year and month, as [year, month]. */
export function shiftMonth(
  year: number,
  month: number,
  by: number,
): [number, number] {
  const index = year * 12 + (month - 1) + by;
  return [Math.floor(index / 12), (index % 12) + 1];
}

/** "december 2026" */
export function monthName(year: number, month: number): string {
  return new Intl.DateTimeFormat("da-DK", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 15)));
}
