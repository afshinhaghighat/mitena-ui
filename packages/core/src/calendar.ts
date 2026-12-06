/**
 * Calendar math for date pickers, shared by every adapter. Dates are plain
 * ISO strings (YYYY-MM-DD) so values survive SSR, forms and JSON untouched,
 * and no time zone can shift a day.
 */
export type ISODate = string;

export interface CalendarDay {
  date: ISODate;
  day: number;
  /** Falls in the month being shown (false for the leading and trailing days). */
  inMonth: boolean;
}

const pad = (n: number) => String(n).padStart(2, "0");

export function toISODate(year: number, month: number, day: number): ISODate {
  const d = new Date(Date.UTC(year, month, day));
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

export function parseISODate(value: string | null | undefined): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value ?? "");
  if (!m) return null;
  const [year, month, day] = [Number(m[1]), Number(m[2]) - 1, Number(m[3])];
  return toISODate(year, month, day) === value ? { year, month, day } : null;
}

/** Adds days (positive or negative) to an ISO date. */
export function addDays(date: ISODate, days: number): ISODate {
  const p = parseISODate(date)!;
  return toISODate(p.year, p.month, p.day + days);
}

/** Adds months, clamping the day to the target month's length (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(date: ISODate, months: number): ISODate {
  const p = parseISODate(date)!;
  const target = new Date(Date.UTC(p.year, p.month + months, 1));
  const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  return toISODate(target.getUTCFullYear(), target.getUTCMonth(), Math.min(p.day, last));
}

export function weekdayOf(date: ISODate): number {
  const p = parseISODate(date)!;
  return new Date(Date.UTC(p.year, p.month, p.day)).getUTCDay();
}

/**
 * Six weeks of days for the month that contains `date`, starting on
 * `weekStart` (0 = Sunday, 1 = Monday, 6 = Saturday, as in Persian locales).
 */
export function monthMatrix(date: ISODate, weekStart = 1): CalendarDay[][] {
  const p = parseISODate(date)!;
  const first = toISODate(p.year, p.month, 1);
  const lead = (weekdayOf(first) - weekStart + 7) % 7;
  const start = addDays(first, -lead);
  const weeks: CalendarDay[][] = [];
  for (let w = 0; w < 6; w++) {
    const week: CalendarDay[] = [];
    for (let d = 0; d < 7; d++) {
      const iso = addDays(start, w * 7 + d);
      const q = parseISODate(iso)!;
      week.push({ date: iso, day: q.day, inMonth: q.month === p.month });
    }
    weeks.push(week);
  }
  return weeks;
}

/** Inclusive bounds check; either bound may be missing. */
export function isWithin(date: ISODate, min?: ISODate | null, max?: ISODate | null): boolean {
  return (!min || date >= min) && (!max || date <= max);
}

/**
 * Grid keyboard model (WAI-ARIA date picker): arrows move by day or week and
 * follow the text direction, Home/End go to the start or end of the week,
 * PageUp/PageDown change month (with Shift, year). Returns null for other keys.
 */
export function calendarKey(options: { key: string; shiftKey?: boolean; date: ISODate; dir?: "ltr" | "rtl"; weekStart?: number }): ISODate | null {
  const { key, shiftKey, date, dir = "ltr", weekStart = 1 } = options;
  const flip = dir === "rtl" ? -1 : 1;
  switch (key) {
    case "ArrowRight": return addDays(date, 1 * flip);
    case "ArrowLeft": return addDays(date, -1 * flip);
    case "ArrowDown": return addDays(date, 7);
    case "ArrowUp": return addDays(date, -7);
    case "Home": return addDays(date, -((weekdayOf(date) - weekStart + 7) % 7));
    case "End": return addDays(date, 6 - ((weekdayOf(date) - weekStart + 7) % 7));
    case "PageUp": return addMonths(date, shiftKey ? -12 : -1);
    case "PageDown": return addMonths(date, shiftKey ? 12 : 1);
    default: return null;
  }
}

/** Today in the user's local calendar, as an ISO date. */
export function todayISO(now = new Date()): ISODate {
  return toISODate(now.getFullYear(), now.getMonth(), now.getDate());
}
