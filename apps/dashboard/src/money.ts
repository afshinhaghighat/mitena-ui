import { formatCurrency } from "@motifspan/core";
import { currencyFor, rateFor, type AppLocale } from "./i18n.ts";

export function money(usd: number, locale: AppLocale): string {
  const amount = usd * rateFor[locale];
  return formatCurrency(locale === "fa" ? Math.round(amount / 1000) * 1000 : amount, { locale, currency: currencyFor[locale] });
}
