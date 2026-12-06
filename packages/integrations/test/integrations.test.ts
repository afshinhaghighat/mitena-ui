import { afterEach, describe, expect, it, vi } from "vitest";
import type { ChartConfiguration } from "chart.js";
import { celebrate } from "../src/confetti.ts";
import { enableKeyboardReorder } from "../src/sortable.ts";
import { themeChartConfig } from "../src/chart.ts";
import { readTheme } from "../src/theme.ts";
import { enableToolbarKeys, mountEditor } from "../src/editor.ts";

const theme = { text: "#111", muted: "#555", subtle: "#777", border: "#ddd", surface: "#fff", action: "#155dfc", font: "Inter", series: ["#155dfc", "#10b981", "#f59e0b"] };
const key = (el: Element, k: string, init: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...init }));

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

describe("readTheme", () => {
  it("reads tokens from the element's scope and falls back to defaults", () => {
    const el = document.createElement("div");
    el.style.setProperty("--mi-action", "#e11d48");
    document.body.append(el);
    const t = readTheme(el);
    expect(t.action).toBe("#e11d48");
    expect(t.series[0]).toBe("#e11d48");
    expect(t.surface).toBe("#ffffff");
  });
});

describe("themeChartConfig", () => {
  it("colors datasets from the series and keeps explicit values", () => {
    const config: ChartConfiguration<"line"> = {
      type: "line",
      data: { labels: ["a", "b"], datasets: [{ label: "One", data: [1, 2] }, { label: "Two", data: [2, 1], borderColor: "red" }] },
      options: { plugins: { legend: { display: false } } },
    };
    const out = themeChartConfig(config, theme);
    expect(out.data.datasets[0]!.borderColor).toBe("#155dfc");
    expect(out.data.datasets[1]!.borderColor).toBe("red");
    const legend = out.options!.plugins!.legend!;
    expect(legend.display).toBe(false);
    expect(legend.labels!.color).toBe("#555");
    expect((out.options!.scales!.x as { grid: { display: boolean } }).grid.display).toBe(false);
  });

  it("uses the whole palette for circular charts and drops axes", () => {
    const out = themeChartConfig({ type: "doughnut", data: { labels: ["a", "b"], datasets: [{ data: [1, 2] }] } }, theme);
    expect(out.data.datasets[0]!.backgroundColor).toEqual(theme.series);
    expect(out.options!.scales).toBeUndefined();
  });
});

describe("enableKeyboardReorder", () => {
  const build = () => {
    document.body.innerHTML = `<div><ul id="l">${["Alpha", "Beta", "Gamma"]
      .map((n) => `<li data-id="${n.toLowerCase()}"><button data-part="handle">Move</button><span data-part="label">${n}</span></li>`)
      .join("")}</ul></div>`;
    return document.getElementById("l")!;
  };
  const order = (l: HTMLElement) => [...l.children].map((c) => (c as HTMLElement).dataset.id);

  it("picks up, moves and drops with announcements", () => {
    const list = build();
    const onReorder = vi.fn();
    enableKeyboardReorder(list, { onReorder });
    const handle = list.querySelector<HTMLElement>('[data-id="alpha"] [data-part="handle"]')!;
    key(handle, " ");
    expect(handle.getAttribute("aria-pressed")).toBe("true");
    const live = document.querySelector("[data-mi-sortable-live]")!;
    expect(live.textContent).toContain("Alpha picked up, position 1 of 3");
    key(handle, "ArrowDown");
    key(handle, "ArrowDown");
    expect(order(list)).toEqual(["beta", "gamma", "alpha"]);
    expect(onReorder).not.toHaveBeenCalled();
    key(handle, " ");
    expect(onReorder).toHaveBeenCalledWith({ order: ["beta", "gamma", "alpha"], from: 0, to: 2 });
    expect(live.textContent).toContain("dropped at position 3 of 3");
  });

  it("puts the item back on Escape", () => {
    const list = build();
    const onReorder = vi.fn();
    enableKeyboardReorder(list, { onReorder });
    const handle = list.querySelector<HTMLElement>('[data-id="gamma"] [data-part="handle"]')!;
    key(handle, "Enter");
    key(handle, "ArrowUp");
    expect(order(list)).toEqual(["alpha", "gamma", "beta"]);
    key(handle, "Escape");
    expect(order(list)).toEqual(["alpha", "beta", "gamma"]);
    expect(onReorder).not.toHaveBeenCalled();
  });

  it("moves in one step with Alt+Arrow and keeps a provided live region", () => {
    const list = build();
    const live = document.createElement("div");
    live.dataset.miSortableLive = "";
    list.after(live);
    const onReorder = vi.fn();
    const stop = enableKeyboardReorder(list, { onReorder });
    key(list.querySelector('[data-id="beta"] [data-part="handle"]')!, "ArrowUp", { altKey: true });
    expect(onReorder).toHaveBeenCalledWith({ order: ["beta", "alpha", "gamma"], from: 1, to: 0 });
    stop();
    expect(live.isConnected).toBe(true);
  });
});

describe("editor", () => {
  it("roves focus across toolbar buttons", () => {
    document.body.innerHTML = `<div id="t" role="toolbar"><button>A</button><button>B</button><button>C</button></div>`;
    const toolbar = document.getElementById("t")!;
    enableToolbarKeys(toolbar);
    const [a, b, c] = [...toolbar.querySelectorAll("button")];
    expect(a!.tabIndex).toBe(0);
    expect(b!.tabIndex).toBe(-1);
    a!.focus();
    key(a!, "ArrowRight");
    expect(document.activeElement).toBe(b);
    key(b!, "End");
    expect(document.activeElement).toBe(c);
  });

  it("mounts Tiptap, runs toolbar commands and syncs the hidden input", async () => {
    document.body.innerHTML = `<div id="e" class="mi-editor"><div data-part="toolbar"><button data-command="bold">B</button><button data-command="undo">U</button></div><div data-part="content"><p>Hello</p></div><input type="hidden" name="body"></div>`;
    const root = document.getElementById("e")!;
    const changes: string[] = [];
    const { editor, destroy } = await mountEditor(root, { label: "Notes", onUpdate: (h) => changes.push(h) });
    const area = root.querySelector('[role="textbox"]')!;
    expect(area.getAttribute("aria-label")).toBe("Notes");
    expect(root.querySelector<HTMLInputElement>("input")!.value).toBe("<p>Hello</p>");
    editor.commands.selectAll();
    root.querySelector<HTMLButtonElement>('[data-command="bold"]')!.click();
    expect(editor.getHTML()).toBe("<p><strong>Hello</strong></p>");
    expect(root.querySelector('[data-command="bold"]')!.getAttribute("aria-pressed")).toBe("true");
    expect(root.querySelector<HTMLInputElement>("input")!.value).toBe("<p><strong>Hello</strong></p>");
    expect(changes.at(-1)).toBe("<p><strong>Hello</strong></p>");
    destroy();
  });
});

describe("celebrate", () => {
  it("skips the burst when reduced motion is preferred", async () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce"), addEventListener() {}, removeEventListener() {} }));
    expect(await celebrate()).toBe(false);
  });
});
