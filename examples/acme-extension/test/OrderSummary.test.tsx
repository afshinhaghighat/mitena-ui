import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { MotifspanProvider, ThemeScope } from "@motifspan/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OrderSummary, orderTotals, labelsFor } from "../src/index.ts";
import { sampleOrder } from "../examples/order-summary/data.ts";

afterEach(cleanup);

describe("OrderSummary · ready", () => {
  it("lists lines and totals formatted in the order currency", () => {
    render(<OrderSummary status="ready" order={sampleOrder} locale="en-US" />);
    const region = screen.getByRole("region", { name: "Order #10482" });
    expect(region.dataset.status).toBe("ready");
    expect(screen.getByText("2 × Indigo throw")).toBeTruthy();
    expect(screen.getByText("€178.00")).toBeTruthy();
    expect(screen.getByText("Free")).toBeTruthy();
    expect(screen.getByText("−€20.00")).toBeTruthy();
    expect(screen.getByText("€268.00")).toBeTruthy();
    expect(screen.getByText("€248.00")).toBeTruthy();
    expect(screen.getByText("Paid").closest(".ms-badge")?.getAttribute("data-tone")).toBe("success");
  });

  it("computes totals with shipping, discount and tax", () => {
    expect(orderTotals(sampleOrder)).toEqual({ subtotal: 268, total: 248 });
    expect(orderTotals({ ...sampleOrder, shipping: 4.99, discount: 0, tax: 0 }).total).toBe(272.99);
  });

  it("follows the provider locale for labels and number formats", () => {
    render(
      <MotifspanProvider locale="de-DE">
        <OrderSummary status="ready" order={sampleOrder} />
      </MotifspanProvider>,
    );
    expect(screen.getByRole("region", { name: "Bestellung #10482" })).toBeTruthy();
    expect(screen.getByText("248,00 €")).toBeTruthy();
  });

  it("renders Persian labels and digits for fa", () => {
    render(<OrderSummary status="ready" order={sampleOrder} locale="fa" />);
    expect(screen.getByText("پرداخت‌شده")).toBeTruthy();
    expect(screen.getByText("جمع کل").nextElementSibling?.textContent).toMatch(/[۰-۹]/);
  });

  it("lets apps override any label", () => {
    render(<OrderSummary status="ready" order={sampleOrder} labels={{ total: "Grand total", status: { paid: "Settled" } as never }} />);
    expect(screen.getByText("Grand total")).toBeTruthy();
    expect(screen.getByText("Settled")).toBeTruthy();
    expect(labelsFor("en", { status: { paid: "Settled" } as never }).status.pending).toBe("Payment pending");
  });

  it("renders app actions in the footer", () => {
    render(<OrderSummary status="ready" order={sampleOrder} actions={<button>Track order</button>} />);
    expect(screen.getByRole("button", { name: "Track order" }).closest("[data-part='footer']")).toBeTruthy();
  });
});

describe("OrderSummary · loading", () => {
  it("marks the region busy, announces loading and hides numbers", () => {
    render(<OrderSummary status="loading" order={sampleOrder} />);
    const region = screen.getByRole("region", { name: "Order summary" });
    expect(region.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("status").textContent).toBe("Loading your order");
    expect(region.querySelectorAll(".ms-skeleton").length).toBeGreaterThan(0);
    expect(region.textContent).not.toContain("€");
  });

  it("falls back to loading when ready has no order yet", () => {
    render(<OrderSummary status="ready" />);
    expect(screen.getByRole("region").getAttribute("aria-busy")).toBe("true");
  });
});

describe("OrderSummary · error", () => {
  it("announces the error and retries from the keyboard", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(<OrderSummary status="error" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("We couldn't load this order");
    await user.tab();
    const retry = screen.getByRole("button", { name: "Try again" });
    expect(document.activeElement).toBe(retry);
    await user.keyboard("{Enter}");
    await user.keyboard(" ");
    expect(onRetry).toHaveBeenCalledTimes(2);
  });

  it("keeps the retry button focusable but inert while retrying", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(<OrderSummary status="error" onRetry={onRetry} retrying />);
    const retry = screen.getByRole("button");
    expect(retry.getAttribute("aria-busy")).toBe("true");
    retry.focus();
    await user.keyboard("{Enter}");
    expect(onRetry).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(retry);
  });

  it("omits the retry button when there is nothing to retry", () => {
    render(<OrderSummary status="error" />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("OrderSummary · theming and SSR", () => {
  it("uses only Motifspan parts and data hooks, so themes apply through tokens", () => {
    render(
      <ThemeScope theme="dark" brand="pomegranate">
        <OrderSummary status="ready" order={sampleOrder} />
      </ThemeScope>,
    );
    const region = screen.getByRole("region");
    expect(region.classList.contains("ms-card")).toBe(true);
    expect(region.dataset.variant).toBe("outlined");
    expect(region.closest("[data-ms-theme='dark'][data-ms-brand='pomegranate']")).toBeTruthy();
    expect(region.getAttribute("style")).toBeNull();
  });

  it("renders on the server without a DOM", () => {
    const html = renderToString(<OrderSummary status="ready" order={sampleOrder} locale="en-US" />);
    expect(html).toContain("Order #10482");
    expect(html).toContain("€248.00");
  });

  it("supports a custom heading level", () => {
    render(<OrderSummary status="loading" headingLevel={3} />);
    expect(screen.getByRole("heading", { level: 3, name: "Order summary" })).toBeTruthy();
  });
});
