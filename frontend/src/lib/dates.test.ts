import { describe, expect, it } from "vitest";
import { monthGrid, monthName, shiftMonth, weekdaysInWords } from "./dates";

describe("monthGrid", () => {
  it("starts on Monday without blanks when the month does", () => {
    // 1 June 2026 is a Monday.
    const weeks = monthGrid(2026, 6);
    expect(weeks[0]![0]).toBe("2026-06-01");
    expect(weeks.every((w) => w.length === 7)).toBe(true);
  });

  it("puts six blanks before a month that starts on Sunday", () => {
    // 1 November 2026 is a Sunday.
    const weeks = monthGrid(2026, 11);
    expect(weeks[0]!.slice(0, 6)).toEqual(Array(6).fill(null));
    expect(weeks[0]![6]).toBe("2026-11-01");
    expect(weeks.at(-1)!.includes("2026-11-30")).toBe(true);
  });

  it("has 29 days in February of a leap year", () => {
    const days = monthGrid(2028, 2).flat().filter(Boolean);
    expect(days).toHaveLength(29);
    expect(days.at(-1)).toBe("2028-02-29");
  });

  it("lays out December 2026 as the frame shows it (1st on Tuesday)", () => {
    const weeks = monthGrid(2026, 12);
    expect(weeks[0]).toEqual([
      null,
      "2026-12-01",
      "2026-12-02",
      "2026-12-03",
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ]);
  });
});

describe("shiftMonth", () => {
  it("moves from December to January of the next year", () => {
    expect(shiftMonth(2026, 12, 1)).toEqual([2027, 1]);
  });

  it("moves back from January to December", () => {
    expect(shiftMonth(2027, 1, -1)).toEqual([2026, 12]);
  });
});

describe("monthName", () => {
  it("names the month in Danish", () => {
    expect(monthName(2026, 12)).toBe("december 2026");
  });
});

describe("weekdaysInWords", () => {
  it("joins a run of days", () => {
    expect(weekdaysInWords([1, 2, 3, 4, 5, 6])).toBe("mandag til lørdag");
  });
});
