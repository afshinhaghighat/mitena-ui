export type Locale = "en" | "de" | "fa";

/** UI strings used inside Motifspan components. Override any key per app. */
export interface Messages {
  close: string;
  loading: string;
  dismiss: string;
  retry: string;
  required: string;
  optional: string;
  showPassword: string;
  hidePassword: string;
  sortAscending: string;
  sortDescending: string;
  selectAll: string;
  selectRow: string;
  selectedCount: (count: number) => string;
  errorSummaryTitle: (count: number) => string;
  pagination: string;
  previous: string;
  next: string;
  pageOf: (page: number, total: number) => string;
  breadcrumb: string;
  noResults: string;
}

const en: Messages = {
  close: "Close",
  loading: "Loading",
  dismiss: "Dismiss",
  retry: "Try again",
  required: "required",
  optional: "optional",
  showPassword: "Show password",
  hidePassword: "Hide password",
  sortAscending: "sorted ascending",
  sortDescending: "sorted descending",
  selectAll: "Select all rows",
  selectRow: "Select row",
  selectedCount: (n) => `${n} selected`,
  errorSummaryTitle: (n) => (n === 1 ? "There is 1 problem" : `There are ${n} problems`),
  pagination: "Pagination",
  previous: "Previous",
  next: "Next",
  pageOf: (p, t) => `Page ${p} of ${t}`,
  breadcrumb: "Breadcrumb",
  noResults: "No results",
};

const de: Messages = {
  close: "Schließen",
  loading: "Wird geladen",
  dismiss: "Ausblenden",
  retry: "Erneut versuchen",
  required: "Pflichtfeld",
  optional: "optional",
  showPassword: "Passwort anzeigen",
  hidePassword: "Passwort verbergen",
  sortAscending: "aufsteigend sortiert",
  sortDescending: "absteigend sortiert",
  selectAll: "Alle Zeilen auswählen",
  selectRow: "Zeile auswählen",
  selectedCount: (n) => `${n} ausgewählt`,
  errorSummaryTitle: (n) => (n === 1 ? "Es gibt 1 Problem" : `Es gibt ${n} Probleme`),
  pagination: "Seitennavigation",
  previous: "Zurück",
  next: "Weiter",
  pageOf: (p, t) => `Seite ${p} von ${t}`,
  breadcrumb: "Brotkrümelnavigation",
  noResults: "Keine Ergebnisse",
};

const fa: Messages = {
  close: "بستن",
  loading: "در حال بارگذاری",
  dismiss: "رد کردن",
  retry: "تلاش دوباره",
  required: "الزامی",
  optional: "اختیاری",
  showPassword: "نمایش رمز عبور",
  hidePassword: "پنهان کردن رمز عبور",
  sortAscending: "مرتب‌شده صعودی",
  sortDescending: "مرتب‌شده نزولی",
  selectAll: "انتخاب همه ردیف‌ها",
  selectRow: "انتخاب ردیف",
  selectedCount: (n) => `${formatNumber(n, "fa")} مورد انتخاب شد`,
  errorSummaryTitle: (n) => `${formatNumber(n, "fa")} مشکل وجود دارد`,
  pagination: "صفحه‌بندی",
  previous: "قبلی",
  next: "بعدی",
  pageOf: (p, t) => `صفحه ${formatNumber(p, "fa")} از ${formatNumber(t, "fa")}`,
  breadcrumb: "مسیر راهنما",
  noResults: "نتیجه‌ای یافت نشد",
};

export const messages: Record<Locale, Messages> = { en, de, fa };

export function getMessages(locale: string, overrides: Partial<Messages> = {}): Messages {
  const base = messages[(locale.split("-")[0] as Locale)] ?? en;
  return { ...base, ...overrides };
}

const RTL_LANGS = new Set(["ar", "fa", "he", "ur", "ps", "ckb", "dv", "yi"]);

/** Writing direction for a BCP 47 locale. */
export function directionOf(locale: string): "ltr" | "rtl" {
  return RTL_LANGS.has(locale.split("-")[0]!.toLowerCase()) ? "rtl" : "ltr";
}

export function formatNumber(value: number, locale: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

/** Currency formatting is always explicit: the app passes locale and currency. */
export function formatCurrency(amount: number, options: { locale: string; currency: string; display?: "symbol" | "code" | "narrowSymbol" }): string {
  return new Intl.NumberFormat(options.locale, { style: "currency", currency: options.currency, currencyDisplay: options.display ?? "symbol" }).format(amount);
}

export function formatDate(value: Date | string | number, locale: string, options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }): string {
  return new Intl.DateTimeFormat(locale, options).format(new Date(value));
}
