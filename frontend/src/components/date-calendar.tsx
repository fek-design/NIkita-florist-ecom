"use client";

// The calendar behind "Anden dato" (V0.4 frame S4-kalender, Felix, 5 Dec;
// change storefront-polish). It replaces the phone's own date list, which
// cannot show why a day is missing. A day can be chosen only if the server's
// available-dates list has it, so Sundays, closed dates and the cut-off need
// no rules here. Keyboard and screen reader follow the WAI-ARIA date picker
// dialog pattern: arrows by day and week, Page Up/Down by month, Enter or
// Space chooses, Escape closes, and focus goes back to "Anden dato".
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CaretLeftIcon, CaretRightIcon, XIcon } from "@/components/icons";
import {
  addDays,
  longDate,
  monthGrid,
  monthName,
  shiftMonth,
} from "@/lib/dates";
import styles from "./date-calendar.module.css";

const WEEKDAYS: [string, string][] = [
  ["man", "mandag"],
  ["tir", "tirsdag"],
  ["ons", "onsdag"],
  ["tor", "torsdag"],
  ["fre", "fredag"],
  ["lør", "lørdag"],
  ["søn", "søndag"],
];

/** Monday = 0 … Sunday = 6. */
function weekday(date: string): number {
  return (new Date(`${date}T12:00:00Z`).getUTCDay() + 6) % 7;
}

function ym(date: string): [number, number] {
  return [Number(date.slice(0, 4)), Number(date.slice(5, 7))];
}

export function DateCalendar({
  dates,
  today,
  selected,
  note,
  onChoose,
  onClose,
}: {
  /** Available dates, YYYY-MM-DD, in order. */
  dates: string[];
  today: string;
  selected: string | null;
  note: string;
  onChoose: (date: string) => void;
  onClose: () => void;
}) {
  const available = new Set(dates);
  const start = selected ?? dates[0] ?? today;
  const [focusDate, setFocusDate] = useState(start);
  const [year, month] = ym(focusDate);
  const [firstYear, firstMonth] = ym(today);
  const [lastYear, lastMonth] = ym(dates.at(-1) ?? today);
  const atFirst = year * 12 + month <= firstYear * 12 + firstMonth;
  const atLast = year * 12 + month >= lastYear * 12 + lastMonth;
  const grid = useRef<HTMLTableElement>(null);
  const root = useRef<HTMLDivElement>(null);

  // On open, focus the chosen day or the first available one; after a key
  // or a month button moves it, follow it (also into another month).
  useEffect(() => {
    grid.current
      ?.querySelector<HTMLButtonElement>(`[data-date="${focusDate}"]`)
      ?.focus();
  }, [focusDate]);

  // Closes when the visitor taps or tabs outside, like any popup.
  useEffect(() => {
    function outside(e: Event) {
      if (root.current && !root.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [onClose]);

  function goMonth(by: number) {
    const [y, m] = shiftMonth(year, month, by);
    const days = monthGrid(y, m)
      .flat()
      .filter((d): d is string => !!d);
    // Land on the first available day of that month, else its first day.
    setFocusDate(days.find((d) => available.has(d)) ?? days[0]!);
  }

  function onGridKey(e: KeyboardEvent) {
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    let next: string | null = null;
    if (e.key in steps) next = addDays(focusDate, steps[e.key]!);
    else if (e.key === "Home") next = addDays(focusDate, -weekday(focusDate));
    else if (e.key === "End") next = addDays(focusDate, 6 - weekday(focusDate));
    else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      if (e.key === "PageUp" ? !atFirst : !atLast)
        goMonth(e.key === "PageUp" ? -1 : 1);
      return;
    }
    if (!next) return;
    e.preventDefault();
    // Stay within the months that can hold an available day.
    const [ny, nm] = ym(next);
    const index = ny * 12 + nm;
    if (
      index < firstYear * 12 + firstMonth ||
      index > lastYear * 12 + lastMonth
    )
      return;
    setFocusDate(next);
  }

  const title = monthName(year, month);

  return (
    <div
      ref={root}
      className={styles.calendar}
      role="dialog"
      aria-labelledby="kalender-titel"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
      }}
    >
      <div className={styles.head}>
        <h3 id="kalender-titel" className={styles.title}>
          Vælg dag
        </h3>
        <button
          type="button"
          className={styles.close}
          aria-label="Luk kalenderen"
          onClick={onClose}
        >
          <XIcon />
        </button>
      </div>
      <div className={styles.month}>
        <button
          type="button"
          className={styles.arrow}
          aria-label="Forrige måned"
          disabled={atFirst}
          onClick={() => goMonth(-1)}
        >
          <CaretLeftIcon />
        </button>
        <p className={styles.monthName} aria-live="polite" id="kalender-maaned">
          {title.charAt(0).toUpperCase() + title.slice(1)}
        </p>
        <button
          type="button"
          className={styles.arrow}
          aria-label="Næste måned"
          disabled={atLast}
          onClick={() => goMonth(1)}
        >
          <CaretRightIcon />
        </button>
      </div>
      <table
        ref={grid}
        className={styles.grid}
        role="grid"
        aria-labelledby="kalender-maaned"
        onKeyDown={onGridKey}
      >
        <thead>
          <tr>
            {WEEKDAYS.map(([short, full]) => (
              <th key={short} scope="col" abbr={full}>
                {short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {monthGrid(year, month).map((week, w) => (
            <tr key={w}>
              {week.map((day, d) => {
                if (!day) return <td key={d} />;
                const can = available.has(day);
                const isToday = day === today;
                const chosen = day === selected;
                return (
                  <td key={d} aria-selected={chosen}>
                    <button
                      type="button"
                      data-date={day}
                      tabIndex={day === focusDate ? 0 : -1}
                      className={styles.day}
                      aria-disabled={!can || undefined}
                      aria-current={isToday ? "date" : undefined}
                      aria-label={`${longDate(day)}${isToday ? ", i dag" : ""}${can ? "" : ", kan ikke vælges"}`}
                      onClick={() => {
                        if (can) onChoose(day);
                      }}
                      onFocus={() => {
                        if (day !== focusDate) setFocusDate(day);
                      }}
                    >
                      {Number(day.slice(8))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={styles.note}>{note}</p>
    </div>
  );
}
