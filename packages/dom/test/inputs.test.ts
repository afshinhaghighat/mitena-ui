import { afterEach, describe, expect, it, vi } from "vitest";
import { init, normalizeHex } from "../src/index.ts";

afterEach(() => {
  document.body.innerHTML = "";
});

const key = (el: Element, k: string, extra: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }));
const type = (el: HTMLInputElement | HTMLTextAreaElement, value: string) => {
  el.value = value;
  el.dispatchEvent(new Event("input", { bubbles: true }));
};
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;

describe("range slider", () => {
  it("fills the track and mirrors the value into the output", () => {
    document.body.innerHTML = `<div data-mi-range data-suffix="%"><output></output><input type="range" min="0" max="200" value="50"></div>`;
    init();
    const input = $<HTMLInputElement>("input");
    expect(input.style.getPropertyValue("--_fill")).toBe("25%");
    type(input, "100");
    expect($("output").textContent).toBe("100%");
    expect(input.getAttribute("aria-valuetext")).toBe("100%");
  });
});

describe("color picker", () => {
  it("syncs the well, hex field and swatches", () => {
    document.body.innerHTML = `<div data-mi-color-picker><label data-part="swatch"><input type="color" value="#155dfc"></label><input data-part="hex"><button type="button" data-color="#0F766E">Jade</button></div>`;
    const onColor = vi.fn();
    document.body.addEventListener("mi:color", (e) => onColor((e as CustomEvent).detail.value));
    init();
    expect($<HTMLInputElement>("[data-part=hex]").value).toBe("#155dfc");
    $<HTMLButtonElement>("[data-color]").click();
    expect($<HTMLInputElement>("input[type=color]").value).toBe("#0f766e");
    expect($("[data-color]").getAttribute("aria-pressed")).toBe("true");
    const hex = $<HTMLInputElement>("[data-part=hex]");
    hex.value = "nope";
    hex.dispatchEvent(new Event("change"));
    expect(hex.getAttribute("aria-invalid")).toBe("true");
    expect(onColor).toHaveBeenLastCalledWith("#0f766e");
    expect(normalizeHex("ABC")).toBe("#aabbcc");
  });
});

describe("number input", () => {
  it("steps by keyboard-activated buttons and disables at the bounds", () => {
    document.body.innerHTML = `<div data-mi-number-input><button type="button" data-part="decrement">-</button><input type="number" min="1" max="3" value="2"><button type="button" data-part="increment">+</button></div>`;
    init();
    const input = $<HTMLInputElement>("input");
    const inc = $<HTMLButtonElement>("[data-part=increment]");
    inc.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 0 }));
    expect(input.value).toBe("3");
    expect(inc.disabled).toBe(true);
    expect($<HTMLButtonElement>("[data-part=decrement]").disabled).toBe(false);
  });
});

describe("passwords", () => {
  it("toggles visibility and scores strength against the listed rules", () => {
    document.body.innerHTML = `<div data-mi-strong-password>
      <input id="pw" type="password"><button type="button" data-mi-password-toggle aria-controls="pw"></button>
      <p data-part="level"></p>
      <ul><li data-rule="min:10">Ten</li><li data-rule="number">Number</li></ul></div>`;
    init();
    const input = $<HTMLInputElement>("#pw");
    const toggle = $<HTMLButtonElement>("[data-mi-password-toggle]");
    expect(toggle.getAttribute("aria-label")).toBe("Show password");
    toggle.click();
    expect(input.type).toBe("text");
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    type(input, "fjord1");
    const root = $("[data-mi-strong-password]");
    expect(root.dataset.level).toBe("weak");
    expect($('[data-rule="number"]').dataset.met).toBe("true");
    type(input, "fjord-blue-1");
    expect(root.dataset.level).toBe("strong");
    expect($("[data-part=level]").textContent).toContain("Strong");
  });
});

describe("character count", () => {
  it("counts, flags overflow and announces near the limit", () => {
    vi.useFakeTimers();
    document.body.innerHTML = `<div data-mi-character-count data-max="10" data-warn="3"><textarea></textarea><p data-part="count"></p></div>`;
    init();
    const field = $<HTMLTextAreaElement>("textarea");
    type(field, "hello");
    expect($("[data-part=count]").textContent).toContain("5 / 10");
    type(field, "hello wor");
    vi.advanceTimersByTime(600);
    expect($("[data-part=count]").dataset.state).toBe("near");
    expect($("[aria-live]").textContent).toBe("1 characters left");
    type(field, "hello world!");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    type(field, "hi");
    expect(field.hasAttribute("aria-invalid")).toBe(false);
    vi.useRealTimers();
  });
});

describe("PIN input", () => {
  it("advances, fills on paste and reports completion", () => {
    document.body.innerHTML = `<div data-mi-pin-input>${"<input>".repeat(4)}<input type="hidden" name="code"></div>`;
    const onComplete = vi.fn();
    document.body.addEventListener("mi:complete", (e) => onComplete((e as CustomEvent).detail.value));
    init();
    const boxes = [...document.querySelectorAll<HTMLInputElement>("input:not([type=hidden])")];
    boxes[0]!.focus();
    type(boxes[0]!, "7");
    expect(document.activeElement).toBe(boxes[1]);
    type(boxes[1]!, "x");
    expect(boxes[1]!.value).toBe("");
    const paste = new Event("paste", { bubbles: true, cancelable: true }) as Event & { clipboardData: { getData: () => string } };
    paste.clipboardData = { getData: () => "1 2-3" };
    boxes[1]!.dispatchEvent(paste);
    expect(boxes.map((b) => b.value).join("")).toBe("7123");
    expect($<HTMLInputElement>("input[type=hidden]").value).toBe("7123");
    expect(onComplete).toHaveBeenCalledWith("7123");
    boxes[3]!.value = "";
    boxes[3]!.dispatchEvent(new Event("input"));
    key(boxes[3]!, "Backspace");
    expect(document.activeElement).toBe(boxes[2]);
    expect(boxes[2]!.value).toBe("");
  });
});

describe("repeater", () => {
  it("adds rows from the template with unique ids and respects min and max", () => {
    document.body.innerHTML = `<div data-mi-repeater data-max="2">
      <div data-part="items"><div data-part="item"><label for="n-0">Name</label><input id="n-0"><button type="button" data-part="remove">x</button></div></div>
      <template data-part="template"><div data-part="item"><label for="n-__index__">Name</label><input id="n-__index__"><button type="button" data-part="remove">x</button></div></template>
      <button type="button" data-part="add">Add</button><p data-part="status"></p></div>`;
    init();
    const add = $<HTMLButtonElement>("[data-part=add]");
    expect($<HTMLButtonElement>("[data-part=remove]").disabled).toBe(true);
    add.click();
    const rows = document.querySelectorAll("[data-part=items] > [data-part=item]");
    expect(rows).toHaveLength(2);
    expect(document.activeElement?.id).toBe("n-1");
    expect(rows[1]!.querySelector("label")!.htmlFor).toBe("n-1");
    expect(add.disabled).toBe(true);
    expect($("[data-part=status]").textContent).toBe("Row added. 2 / 2");
    rows[1]!.querySelector<HTMLButtonElement>("[data-part=remove]")!.click();
    expect(document.activeElement?.id).toBe("n-0");
    expect(add.disabled).toBe(false);
  });
});

describe("search box", () => {
  it("shows a clear button, clears on Escape and focuses on the shortcut", () => {
    document.body.innerHTML = `<button id="elsewhere">x</button><div data-mi-search-box data-shortcut="/"><input type="search"><kbd data-part="shortcut">/</kbd><button type="button" data-part="clear" hidden>x</button></div>`;
    init();
    const input = $<HTMLInputElement>("input");
    const clear = $<HTMLButtonElement>("[data-part=clear]");
    type(input, "card");
    expect(clear.hidden).toBe(false);
    key(input, "Escape");
    expect(input.value).toBe("");
    expect(clear.hidden).toBe(true);
    $<HTMLButtonElement>("#elsewhere").focus();
    key($("#elsewhere"), "/");
    expect(document.activeElement).toBe(input);
  });
});

const combo = (extra = "", selected = "") => `
  <div class="mi-combobox" data-mi-combobox data-name="who" ${extra}>
    <div data-part="control"><input data-part="input" role="combobox" aria-expanded="false" aria-controls="l"><button type="button" data-part="toggle"></button></div>
    <ul id="l" role="listbox" hidden>
      <li role="option" data-value="ada" aria-selected="${selected === "ada"}">Ada Lovelace</li>
      <li role="option" data-value="grace" aria-selected="false">Grace Hopper</li>
      <li role="option" data-value="zoe" aria-selected="false">Zoë Brown</li>
      <li data-part="empty" hidden>No results</li>
    </ul>
  </div>`;

describe("combobox", () => {
  it("filters, moves the active option and picks with Enter", () => {
    document.body.innerHTML = combo();
    const onChange = vi.fn();
    document.body.addEventListener("mi:change", (e) => onChange((e as CustomEvent).detail.value));
    init();
    const input = $<HTMLInputElement>("[role=combobox]");
    input.focus();
    type(input, "zoe");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    const visible = [...document.querySelectorAll<HTMLElement>("[role=option]")].filter((o) => !o.hidden);
    expect(visible.map((o) => o.dataset.value)).toEqual(["zoe"]);
    expect(input.getAttribute("aria-activedescendant")).toBe(visible[0]!.id);
    key(input, "Enter");
    expect(input.value).toBe("Zoë Brown");
    expect(input.getAttribute("aria-expanded")).toBe("false");
    expect($<HTMLInputElement>('input[type=hidden][name="who"]').value).toBe("zoe");
    expect(onChange).toHaveBeenCalledWith("zoe");
    type(input, "xyz");
    expect($("[data-part=empty]").hidden).toBe(false);
    key(input, "Escape");
    expect(input.value).toBe("Zoë Brown");
  });

  it("opens with ArrowDown and wraps", () => {
    document.body.innerHTML = combo("", "ada");
    init();
    const input = $<HTMLInputElement>("[role=combobox]");
    expect(input.value).toBe("Ada Lovelace");
    key(input, "ArrowDown");
    expect(input.getAttribute("aria-expanded")).toBe("true");
    key(input, "ArrowUp");
    key(input, "ArrowUp");
    expect(document.getElementById(input.getAttribute("aria-activedescendant")!)?.dataset.value).toBe("zoe");
  });

  it("keeps several values as chips in multiple mode", () => {
    document.body.innerHTML = combo("data-multiple");
    init();
    const input = $<HTMLInputElement>("[role=combobox]");
    expect($("[role=listbox]").getAttribute("aria-multiselectable")).toBe("true");
    key(input, "ArrowDown");
    key(input, "Enter");
    key(input, "ArrowDown");
    key(input, "Enter");
    expect([...document.querySelectorAll("[data-part=chip] > span")].map((c) => c.textContent)).toEqual(["Ada Lovelace", "Grace Hopper"]);
    expect([...document.querySelectorAll<HTMLInputElement>('input[type=hidden][name="who"]')].map((i) => i.value)).toEqual(["ada", "grace"]);
    expect(input.getAttribute("aria-expanded")).toBe("true");
    key(input, "Backspace");
    expect(document.querySelectorAll("[data-part=chip]")).toHaveLength(1);
    $<HTMLButtonElement>("[data-part=chip] button").click();
    expect(document.querySelectorAll("[data-part=chip]")).toHaveLength(0);
  });

  it("accepts typed times in time mode", () => {
    document.body.innerHTML = `<div lang="en-US">${combo("data-time")}</div>`;
    init();
    const input = $<HTMLInputElement>("[role=combobox]");
    input.value = "7:45 pm";
    key(input, "Enter");
    expect($<HTMLInputElement>('input[type=hidden][name="who"]').value).toBe("19:45");
    expect(input.value.replace(/\s/u, " ")).toBe("7:45 PM");
  });
});

describe("file input", () => {
  it("lists dropped files and flags ones that break the rules", () => {
    document.body.innerHTML = `<div data-mi-file-input data-max-size="10"><label class="mi-dropzone"><input type="file" multiple accept=".txt"></label><ul data-part="files"></ul></div>`;
    const onFiles = vi.fn();
    document.body.addEventListener("mi:files", (e) => onFiles((e as CustomEvent).detail.files.map((f: File) => f.name)));
    init();
    const drop = new Event("drop", { bubbles: true, cancelable: true }) as Event & { dataTransfer: { files: File[] } };
    drop.dataTransfer = { files: [new File(["hi"], "ok.txt", { type: "text/plain" }), new File(["x".repeat(20)], "big.txt"), new File(["x"], "a.png", { type: "image/png" })] };
    $(".mi-dropzone").dispatchEvent(drop);
    const items = [...document.querySelectorAll<HTMLElement>("[data-part=files] li")];
    expect(items.map((li) => li.dataset.state)).toEqual(["complete", "error", "error"]);
    expect(items[1]!.textContent).toContain("Too large");
    expect(onFiles).toHaveBeenLastCalledWith(["ok.txt"]);
    items[0]!.querySelector<HTMLButtonElement>("[data-part=remove]")!.click();
    expect(document.querySelectorAll("[data-part=files] li")).toHaveLength(2);
    expect(onFiles).toHaveBeenLastCalledWith([]);
  });
});
