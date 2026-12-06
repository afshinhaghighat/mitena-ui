import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Columns, Divider, Figure, KbdCombo, Link, ScrollArea, Splitter } from "../src/index.ts";

afterEach(cleanup);

describe("layout and typography", () => {
  it("maps column options to data hooks", () => {
    const { container } = render(<Columns split="1-2" divided gap={8}><div /><div /></Columns>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.dataset.split).toBe("1-2");
    expect(el.dataset.divided).toBe("true");
    expect(el.dataset.gap).toBe("8");
  });

  it("resizes the splitter with the keyboard and clamps to limits", () => {
    const onSizeChange = vi.fn();
    render(<Splitter defaultSize={40} min={20} max={70} label="Resize sidebar" onSizeChange={onSizeChange}>{[<p key="a">A</p>, <p key="b">B</p>]}</Splitter>);
    const handle = screen.getByRole("separator", { name: "Resize sidebar" });
    expect(handle.getAttribute("aria-valuenow")).toBe("40");
    fireEvent.keyDown(handle, { key: "ArrowRight", shiftKey: true });
    expect(onSizeChange).toHaveBeenLastCalledWith(50);
    fireEvent.keyDown(handle, { key: "End" });
    expect(handle.getAttribute("aria-valuenow")).toBe("70");
  });

  it("renders figures with lazy images and captions", () => {
    render(<Figure src="/a.jpg" alt="Harbour at dusk" caption="Kiel, 2026" ratio="16/9" />);
    const img = screen.getByRole("img", { name: "Harbour at dusk" });
    expect(img.getAttribute("loading")).toBe("lazy");
    expect(screen.getByText("Kiel, 2026").tagName).toBe("FIGCAPTION");
  });

  it("marks external links and announces the new tab", () => {
    render(<Link href="https://example.com" external>Docs</Link>);
    const link = screen.getByRole("link", { name: /Docs/ });
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");
    expect(link.textContent).toContain("opens in a new tab");
  });

  it("renders labelled and vertical dividers as separators", () => {
    render(<><Divider label="or" /><Divider orientation="vertical" /></>);
    expect(screen.getAllByRole("separator")).toHaveLength(2);
    expect(screen.getByText("or").getAttribute("data-label")).toBe("center");
  });

  it("nests keys in a combo and makes labelled scroll areas focusable", () => {
    const { container } = render(<><KbdCombo keys={["Ctrl", "K"]} label="Control K" /><ScrollArea label="Log" maxHeight={100} /></>);
    expect(container.querySelectorAll("kbd.mi-kbd")).toHaveLength(2);
    expect(screen.getByRole("region", { name: "Log" }).tabIndex).toBe(0);
  });
});
