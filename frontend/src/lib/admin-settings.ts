// "Levering og kapacitet" (B6): the settings as the back office reads and
// saves them (GET/PUT /vaerksted/settings), and the closed days as ranges.
import { addDays } from "@/lib/dates";

export type WeekdayKey = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type Settings = {
  deliveryFeeOere: number;
  cardPriceOere: number;
  customAmountEnabled: boolean;
  sameDayCutoff: string;
  /** "HH:MM" the day before; null: no limit (Felix, 2 Dec: 18:00). */
  nextDayCutoff: string | null;
  deliveryWeekdays: number[];
  openingHours: Partial<Record<WeekdayKey, [string, string]>>;
  deliveriesPerDay: number;
  funeralsPerDay: number;
  pickupsPerSlot: number;
  postcodes: { postcode: string; town: string }[];
  closedDates: { date: string; reason: string }[];
};

export type SavedSettings = Settings & {
  ordersOnClosedDays: { date: string; count: number }[];
};

/** ISO weekday (1 = Monday) with B6's short name and the opening-hours key. */
export const WEEKDAYS: {
  iso: number;
  short: string;
  long: string;
  key: WeekdayKey;
}[] = [
  { iso: 1, short: "Man", long: "Mandag", key: "mon" },
  { iso: 2, short: "Tir", long: "Tirsdag", key: "tue" },
  { iso: 3, short: "Ons", long: "Onsdag", key: "wed" },
  { iso: 4, short: "Tor", long: "Torsdag", key: "thu" },
  { iso: 5, short: "Fre", long: "Fredag", key: "fri" },
  { iso: 6, short: "Lør", long: "Lørdag", key: "sat" },
  { iso: 7, short: "Søn", long: "Søndag", key: "sun" },
];

export type ClosedRange = { from: string; to: string; dates: string[] };

/** Consecutive closed dates as one range, as B6 lists them. */
export function closedRanges(dates: string[]): ClosedRange[] {
  const sorted = [...dates].sort();
  const ranges: ClosedRange[] = [];
  for (const date of sorted) {
    const last = ranges.at(-1);
    if (last && addDays(last.to, 1) === date) {
      last.to = date;
      last.dates.push(date);
    } else {
      ranges.push({ from: date, to: date, dates: [date] });
    }
  }
  return ranges;
}

/** Every date from `from` to `to`, both included (at most a year). */
export function datesBetween(from: string, to: string): string[] {
  const dates: string[] = [];
  for (let d = from; d <= to && dates.length < 366; d = addDays(d, 1)) {
    dates.push(d);
  }
  return dates;
}

const part = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("da-DK", { ...options, timeZone: "UTC" }).format(
    new Date(`${date}T12:00:00Z`),
  );

/** "Tors. 24.–lør. 26. december"; "Fre. 1. januar" (B6). Danish day
 * numbers already end in a full stop. */
export function rangeText({ from, to }: ClosedRange): string {
  const day = (d: string) =>
    `${part(d, { weekday: "short" })} ${part(d, { day: "numeric" })}`;
  const month = (d: string) => part(d, { month: "long" });
  const text =
    from === to
      ? `${day(from)} ${month(from)}`
      : month(from) === month(to)
        ? `${day(from)}–${day(to)} ${month(to)}`
        : `${day(from)} ${month(from)}–${day(to)} ${month(to)}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
