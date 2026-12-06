import { describe, expect, it } from "vitest";
import { addMonths, calendarKey, isWithin, monthMatrix, parseISODate, todayISO } from "../src/index.ts";

describe("calendar", () => {
  it("builds six Monday-first weeks with leading and trailing days", () => {
    const weeks = monthMatrix("2026-12-15", 1);
    expect(weeks).toHaveLength(6);
    expect(weeks[0]![0]).toEqual({ date: "2026-11-30", day: 30, inMonth: false });
    expect(weeks[0]![1]).toEqual({ date: "2026-12-01", day: 1, inMonth: true });
  });

  it("starts weeks on Saturday for Persian locales", () => {
    expect(monthMatrix("2026-12-15", 6)[0]![0]!.date).toBe("2026-11-28");
  });

  it("clamps the day when adding months and rejects invalid dates", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(parseISODate("2026-02-30")).toBeNull();
  });

  it("follows the grid keyboard model, mirrored in RTL", () => {
    expect(calendarKey({ key: "ArrowRight", date: "2026-12-06" })).toBe("2026-12-07");
    expect(calendarKey({ key: "ArrowRight", date: "2026-12-06", dir: "rtl" })).toBe("2026-12-05");
    expect(calendarKey({ key: "ArrowDown", date: "2026-12-06" })).toBe("2026-12-13");
    expect(calendarKey({ key: "Home", date: "2026-12-06", weekStart: 1 })).toBe("2026-11-30");
    expect(calendarKey({ key: "PageDown", shiftKey: true, date: "2026-12-06" })).toBe("2027-12-06");
    expect(calendarKey({ key: "a", date: "2026-12-06" })).toBeNull();
  });

  it("checks bounds and formats today", () => {
    expect(isWithin("2026-12-06", "2026-12-01", "2026-12-31")).toBe(true);
    expect(isWithin("2026-11-06", "2026-12-01")).toBe(false);
    expect(todayISO(new Date(2026, 11, 6))).toBe("2026-12-06");
  });
});
