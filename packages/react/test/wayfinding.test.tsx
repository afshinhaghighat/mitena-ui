import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MegaMenu, Scrollspy, Stepper } from "../src/index.ts";

afterEach(cleanup);

describe("Stepper", () => {
  const steps = [{ label: "Cart" }, { label: "Shipping" }, { label: "Payment" }, { label: "Review" }];

  it("derives states and marks the current step", () => {
    const { container } = render(<Stepper steps={steps} current={2} label="Checkout progress" />);
    const items = container.querySelectorAll("li");
    expect([...items].map((li) => li.dataset.state)).toEqual(["complete", "complete", "current", "upcoming"]);
    expect(items[2]!.getAttribute("aria-current")).toBe("step");
    expect(items[0]!.textContent).toContain("completed");
  });

  it("lets people go back to completed steps", async () => {
    const onStepClick = vi.fn();
    render(<Stepper steps={steps} current={2} onStepClick={onStepClick} />);
    await userEvent.click(screen.getByRole("button", { name: /Shipping/ }));
    expect(onStepClick).toHaveBeenCalledWith(1);
    expect(screen.queryByRole("button", { name: /Review/ })).toBeNull();
  });
});

describe("Scrollspy", () => {
  it("marks the section that has passed the offset", () => {
    document.body.innerHTML = "";
    const host = document.createElement("div");
    host.innerHTML = '<section id="intro"></section><section id="usage"></section>';
    document.body.append(host);
    const tops: Record<string, number> = { intro: -400, usage: 40 };
    for (const id of Object.keys(tops)) {
      document.getElementById(id)!.getBoundingClientRect = () => ({ top: tops[id]! }) as DOMRect;
    }
    render(<Scrollspy items={[{ id: "intro", label: "Intro" }, { id: "usage", label: "Usage" }]} offset={96} />);
    expect(screen.getByRole("link", { name: "Usage" }).getAttribute("aria-current")).toBe("location");
    tops.usage = 300;
    act(() => void window.dispatchEvent(new Event("scroll")));
    expect(screen.getByRole("link", { name: "Intro" }).getAttribute("aria-current")).toBe("location");
  });
});

describe("MegaMenu", () => {
  const items = [
    { label: "Products", groups: [{ title: "Build", links: [{ label: "Components", href: "#c", description: "Accessible UI" }] }], featured: { title: "New: blocks", href: "#b" } },
    { label: "Docs", groups: [{ links: [{ label: "Guides", href: "#g" }] }] },
    { label: "Pricing", href: "#p" },
  ];

  it("opens one panel at a time and closes on Escape with focus returned", async () => {
    render(<MegaMenu items={items} />);
    const products = screen.getByRole("button", { name: "Products" });
    await userEvent.click(products);
    expect(products.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: /Components/ })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Docs" }));
    expect(products.getAttribute("aria-expanded")).toBe("false");
    const docs = screen.getByRole("button", { name: "Docs" });
    fireEvent.keyDown(screen.getByRole("link", { name: "Guides" }), { key: "Escape" });
    expect(docs.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(docs);
    expect(screen.getByRole("link", { name: "Pricing" }).getAttribute("href")).toBe("#p");
  });
});
