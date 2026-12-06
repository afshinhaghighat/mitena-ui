/**
 * Framework-free helpers shared by the form controls (strong password, time
 * picker, combobox, number input, file input) in every adapter.
 */

/* ------------------------------------------------------------ passwords */

export type PasswordRuleKind = "min" | "upper" | "lower" | "number" | "symbol";

export interface PasswordRule {
  /** Stable key, e.g. `min:12` or `symbol`. */
  id: string;
  label: string;
  test: (value: string) => boolean;
}

const RULE_TESTS: Record<PasswordRuleKind, (arg: number) => (v: string) => boolean> = {
  min: (n) => (v) => [...v].length >= n,
  upper: () => (v) => /\p{Lu}/u.test(v),
  lower: () => (v) => /\p{Ll}/u.test(v),
  number: () => (v) => /\p{Nd}/u.test(v),
  symbol: () => (v) => /[^\p{L}\p{Nd}\s]/u.test(v),
};

const RULE_LABELS: Record<PasswordRuleKind, (arg: number) => string> = {
  min: (n) => `At least ${n} characters`,
  upper: () => "An uppercase letter",
  lower: () => "A lowercase letter",
  number: () => "A number",
  symbol: () => "A symbol",
};

/**
 * Builds a rule from a short spec: `min:12`, `upper`, `lower`, `number` or
 * `symbol`. Pass a label to override the English default.
 */
export function passwordRule(spec: string, label?: string): PasswordRule {
  const [kind, raw] = spec.split(":") as [PasswordRuleKind, string | undefined];
  const make = RULE_TESTS[kind];
  if (!make) throw new Error(`Unknown password rule "${spec}"`);
  const arg = Number(raw ?? 8);
  return { id: spec, label: label ?? RULE_LABELS[kind](arg), test: make(arg) };
}

export const defaultPasswordRules = (minLength = 8): PasswordRule[] =>
  [`min:${minLength}`, "upper", "lower", "number", "symbol"].map((s) => passwordRule(s));

export type StrengthLevel = "empty" | "weak" | "fair" | "good" | "strong";

export interface PasswordStrength {
  /** 0 (empty) to 4 (strong). */
  score: 0 | 1 | 2 | 3 | 4;
  level: StrengthLevel;
  /** Ids of the rules the value meets. */
  passed: string[];
}

/**
 * Scores a password by the share of rules it meets. A value that misses the
 * length rule never scores above "weak", however varied it is.
 */
export function passwordStrength(value: string, rules: PasswordRule[] = defaultPasswordRules()): PasswordStrength {
  if (!value) return { score: 0, level: "empty", passed: [] };
  const passed = rules.filter((r) => r.test(value)).map((r) => r.id);
  const ratio = rules.length ? passed.length / rules.length : 1;
  let score = (ratio >= 1 ? 4 : ratio >= 0.75 ? 3 : ratio >= 0.5 ? 2 : 1) as PasswordStrength["score"];
  const lengthRule = rules.find((r) => r.id.startsWith("min"));
  if (lengthRule && !passed.includes(lengthRule.id)) score = 1;
  const level = (["empty", "weak", "fair", "good", "strong"] as const)[score];
  return { score, level, passed };
}

/* ------------------------------------------------------------ time */

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Time slots as `HH:MM` strings from `start` to `end` inclusive, every `step` minutes. */
export function timeSlots({ step = 30, start = "00:00", end = "23:59" }: { step?: number; start?: string; end?: string } = {}): string[] {
  const out: string[] = [];
  if (step <= 0) return out;
  for (let t = toMinutes(start); t <= toMinutes(end); t += step) out.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
  return out;
}

/** Formats `HH:MM` for display in a locale, e.g. "2:30 PM" in en-US or "14:30" in de. */
export function formatTime(hhmm: string, locale = "en", options: { hour12?: boolean } = {}): string {
  const [h, m] = hhmm.split(":").map(Number);
  const date = new Date(Date.UTC(2000, 0, 1, h ?? 0, m ?? 0));
  const twelve = options.hour12 ?? /h1[12]/.test(new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle ?? "");
  // 24-hour clocks read best zero-padded (09:05); 12-hour ones without (9:05 AM).
  return new Intl.DateTimeFormat(locale, { hour: twelve ? "numeric" : "2-digit", minute: "2-digit", hour12: twelve, timeZone: "UTC" }).format(date);
}

/** Reads loose typed input ("9", "930", "9:30 pm", "21.30") as `HH:MM`, or null. */
export function parseTime(input: string): string | null {
  const text = input.trim().toLowerCase();
  const match = /^(\d{1,2})(?:[:.h]?(\d{2}))?\s*(a|p|am|pm)?\.?m?\.?$/.exec(text);
  if (!match) return null;
  let h = Number(match[1]);
  const m = Number(match[2] ?? 0);
  const meridiem = match[3]?.[0];
  if (meridiem) {
    if (h < 1 || h > 12) return null;
    if (meridiem === "p" && h !== 12) h += 12;
    if (meridiem === "a" && h === 12) h = 0;
  }
  if (h > 23 || m > 59) return null;
  return `${pad(h)}:${pad(m)}`;
}

/* ------------------------------------------------------------ filtering */

/** Lowercases and strips diacritics so "cafe" matches "Café". */
export function normalizeText(value: string): string {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

/** True when every word of `query` appears in `label` (order free). */
export function matchesQuery(label: string, query: string): boolean {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const haystack = normalizeText(label);
  return words.every((w) => haystack.includes(w));
}

/* ------------------------------------------------------------ numbers */

/**
 * Steps a number input value and snaps it to the step grid between min and max.
 * Uses the decimals of `step` so 0.1 + 0.2 gives 0.3, not 0.30000000000000004.
 */
export function stepValue(value: number, direction: 1 | -1, { min = -Infinity, max = Infinity, step = 1 }: { min?: number; max?: number; step?: number } = {}): number {
  const decimals = (String(step).split(".")[1] ?? "").length;
  const base = Number.isFinite(min) ? min : 0;
  const current = Number.isFinite(value) ? value : base;
  const k = (current - base) / step;
  const onGrid = Math.abs(k - Math.round(k)) < 1e-9;
  const nextK = onGrid ? Math.round(k) + direction : direction > 0 ? Math.ceil(k) : Math.floor(k);
  const next = base + nextK * step;
  return Number(Math.min(max, Math.max(min, next)).toFixed(decimals));
}

/* ------------------------------------------------------------ files */

/** Human file size, e.g. "1.4 MB", in the given locale. */
export function formatBytes(bytes: number, locale = "en"): string {
  const units = ["byte", "kilobyte", "megabyte", "gigabyte"] as const;
  let i = 0;
  let n = bytes;
  while (n >= 1000 && i < units.length - 1) {
    n /= 1000;
    i++;
  }
  return new Intl.NumberFormat(locale, { style: "unit", unit: units[i], unitDisplay: i === 0 ? "long" : "short", maximumFractionDigits: i === 0 ? 0 : 1 }).format(n);
}

/** Checks a file against an `accept` attribute value (".pdf,image/*"). */
export function acceptsFile(file: { name: string; type: string }, accept: string | undefined): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean).some((rule) => {
    if (rule.startsWith(".")) return name.endsWith(rule);
    if (rule.endsWith("/*")) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}
