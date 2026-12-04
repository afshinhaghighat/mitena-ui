/** Every user-facing string in Order Summary. Pass `labels` to override any of them. */
export interface OrderSummaryLabels {
  heading: string;
  order: (number: string) => string;
  quantity: (quantity: number, name: string) => string;
  subtotal: string;
  shipping: string;
  freeShipping: string;
  discount: string;
  tax: string;
  total: string;
  status: Record<"paid" | "pending" | "refunded", string>;
  loading: string;
  errorTitle: string;
  errorBody: string;
  retry: string;
}

const en: OrderSummaryLabels = {
  heading: "Order summary",
  order: (n) => `Order #${n}`,
  quantity: (q, name) => `${q} × ${name}`,
  subtotal: "Subtotal",
  shipping: "Shipping",
  freeShipping: "Free",
  discount: "Discount",
  tax: "Tax",
  total: "Total",
  status: { paid: "Paid", pending: "Payment pending", refunded: "Refunded" },
  loading: "Loading your order",
  errorTitle: "We couldn't load this order",
  errorBody: "Check your connection and try again. Your order is safe.",
  retry: "Try again",
};

const de: OrderSummaryLabels = {
  heading: "Bestellübersicht",
  order: (n) => `Bestellung #${n}`,
  quantity: (q, name) => `${q} × ${name}`,
  subtotal: "Zwischensumme",
  shipping: "Versand",
  freeShipping: "Kostenlos",
  discount: "Rabatt",
  tax: "MwSt.",
  total: "Gesamt",
  status: { paid: "Bezahlt", pending: "Zahlung ausstehend", refunded: "Erstattet" },
  loading: "Bestellung wird geladen",
  errorTitle: "Die Bestellung konnte nicht geladen werden",
  errorBody: "Prüfe deine Verbindung und versuche es erneut. Deine Bestellung ist sicher.",
  retry: "Erneut versuchen",
};

const fa: OrderSummaryLabels = {
  heading: "خلاصهٔ سفارش",
  order: (n) => `سفارش ${n}#`,
  quantity: (q, name) => `${q.toLocaleString("fa")} × ${name}`,
  subtotal: "جمع جزء",
  shipping: "ارسال",
  freeShipping: "رایگان",
  discount: "تخفیف",
  tax: "مالیات",
  total: "جمع کل",
  status: { paid: "پرداخت‌شده", pending: "در انتظار پرداخت", refunded: "بازپرداخت‌شده" },
  loading: "در حال بارگذاری سفارش",
  errorTitle: "بارگذاری این سفارش ممکن نشد",
  errorBody: "اتصال خود را بررسی کنید و دوباره تلاش کنید. سفارش شما محفوظ است.",
  retry: "تلاش دوباره",
};

const byLanguage: Record<string, OrderSummaryLabels> = { en, de, fa };

/** Built-in labels for a locale (English, German and Persian ship with the example). */
export function labelsFor(locale: string, overrides?: Partial<OrderSummaryLabels>): OrderSummaryLabels {
  const base = byLanguage[locale.toLowerCase().split("-")[0]!] ?? en;
  return overrides ? { ...base, ...overrides, status: { ...base.status, ...overrides.status } } : base;
}
