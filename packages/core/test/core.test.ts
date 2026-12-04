import { describe, expect, it, vi } from "vitest";
import {
  buttonContract,
  createDisclosure,
  directionOf,
  filterRows,
  formatCurrency,
  getMessages,
  isPointOutside,
  nextSort,
  resolveVariants,
  rovingIndex,
  selectionState,
  shouldDismiss,
  sortRows,
  variantAttributes,
} from "../src/index.ts";

describe("variant contracts", () => {
  it("fills defaults and ignores unknown values", () => {
    expect(resolveVariants(buttonContract, { intent: "danger" })).toEqual({ intent: "danger", size: "md" });
    expect(resolveVariants(buttonContract, { intent: "rainbow" })).toEqual({ intent: "primary", size: "md" });
    expect(variantAttributes({ intent: "ghost", size: undefined })).toEqual({ "data-intent": "ghost" });
  });
});

describe("disclosure", () => {
  it("works uncontrolled", () => {
    const onOpenChange = vi.fn();
    const d = createDisclosure({ onOpenChange });
    d.toggle();
    expect(d.open).toBe(true);
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it("only notifies when controlled", () => {
    const onOpenChange = vi.fn();
    const d = createDisclosure({ open: false, onOpenChange });
    d.show();
    expect(d.open).toBe(false);
    expect(onOpenChange).toHaveBeenCalledWith(true);
    d.sync(true);
    expect(d.open).toBe(true);
  });
});

describe("roving focus", () => {
  it("wraps and honors RTL", () => {
    expect(rovingIndex({ key: "ArrowRight", current: 2, count: 3 })).toBe(0);
    expect(rovingIndex({ key: "ArrowRight", current: 0, count: 3, dir: "rtl" })).toBe(2);
    expect(rovingIndex({ key: "End", current: 0, count: 4 })).toBe(3);
    expect(rovingIndex({ key: "ArrowDown", current: 0, count: 4 })).toBeNull();
  });

  it("skips disabled items", () => {
    expect(rovingIndex({ key: "ArrowRight", current: 0, count: 3, isDisabled: (i) => i === 1 })).toBe(2);
  });
});

describe("dismiss rules", () => {
  it("detects outside points and respects options", () => {
    const rect = { left: 10, top: 10, right: 110, bottom: 60 };
    expect(isPointOutside({ x: 5, y: 20 }, rect)).toBe(true);
    expect(isPointOutside({ x: 50, y: 20 }, rect)).toBe(false);
    expect(shouldDismiss("outside", { closeOnOutsideClick: false })).toBe(false);
    expect(shouldDismiss("escape")).toBe(true);
  });
});

describe("table helpers", () => {
  const rows = [
    { id: "Order 10", total: 30, customer: "Zoë" },
    { id: "Order 9", total: 120, customer: "ana" },
    { id: "Order 11", total: 30, customer: "Émile" },
  ];

  it("sorts numerically and stably", () => {
    const byId = sortRows(rows, { key: "id", direction: "ascending" }, (r, k) => r[k as "id"]);
    expect(byId.map((r) => r.id)).toEqual(["Order 9", "Order 10", "Order 11"]);
    const byTotal = sortRows(rows, { key: "total", direction: "descending" }, (r, k) => r[k as "total"]);
    expect(byTotal.map((r) => r.id)).toEqual(["Order 9", "Order 10", "Order 11"]);
  });

  it("cycles sort state and filters without accents", () => {
    expect(nextSort(null, "id")).toEqual({ key: "id", direction: "ascending" });
    expect(nextSort({ key: "id", direction: "ascending" }, "id").direction).toBe("descending");
    expect(filterRows(rows, "emile", (r) => [r.customer]).map((r) => r.id)).toEqual(["Order 11"]);
    expect(selectionState(1, 3)).toBe("some");
  });
});

describe("i18n", () => {
  it("returns messages and directions", () => {
    expect(getMessages("de-DE").close).toBe("Schließen");
    expect(getMessages("fa").close).toBe("بستن");
    expect(getMessages("xx", { close: "Fermer" }).close).toBe("Fermer");
    expect(directionOf("fa-IR")).toBe("rtl");
    expect(directionOf("de")).toBe("ltr");
  });

  it("formats currency explicitly", () => {
    expect(formatCurrency(1234.5, { locale: "en-US", currency: "USD" })).toBe("$1,234.50");
    expect(formatCurrency(1234.5, { locale: "de-DE", currency: "EUR" }).replace(/\s/g, " ")).toBe("1.234,50 €");
  });
});
