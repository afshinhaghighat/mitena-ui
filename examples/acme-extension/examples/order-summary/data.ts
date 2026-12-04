import type { Order } from "../../src/index.ts";

/** The order shown in the Figma fixture (Order #10482). */
export const sampleOrder: Order = {
  number: "10482",
  currency: "EUR",
  payment: "paid",
  lines: [
    { id: "throw", name: "Indigo throw", quantity: 2, unitPrice: 89 },
    { id: "cushion", name: "Saffron cushion cover", quantity: 1, unitPrice: 42 },
    { id: "candle", name: "Cedar candle", quantity: 1, unitPrice: 48 },
  ],
  shipping: 0,
  discount: 20,
};
