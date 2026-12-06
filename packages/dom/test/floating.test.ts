import { afterEach, describe, expect, it, vi } from "vitest";
import { init } from "../src/index.ts";

afterEach(() => {
  document.body.innerHTML = "";
});

const key = (el: Element, k: string, extra: KeyboardEventInit = {}) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }));
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;

describe("context menu", () => {
  const markup = `<div data-mi-context-menu tabindex="0"><p>File</p>
    <div class="mi-context-menu" role="menu" aria-label="Actions">
      <button role="menuitem" data-value="open"><span data-part="label">Open</span></button>
      <button role="menuitem" aria-disabled="true"><span data-part="label">Locked</span></button>
      <button role="menuitemcheckbox" aria-checked="false" data-value="grid"><span data-part="label">Grid</span></button>
      <button role="menuitem" data-value="delete"><span data-part="label">Delete</span></button>
    </div></div>`;

  it("opens at the pointer, focuses the first item and closes with Escape", () => {
    document.body.innerHTML = markup;
    init();
    const target = $("[data-mi-context-menu]");
    const menu = $("[role=menu]");
    expect(menu.hidden).toBe(true);
    const ev = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 40, clientY: 50 });
    target.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(menu.hidden).toBe(false);
    expect(menu.style.getPropertyValue("--_x")).toBe("40px");
    expect(document.activeElement?.textContent).toBe("Open");
    key(document.activeElement!, "ArrowDown");
    expect(document.activeElement?.textContent).toBe("Grid");
    key(document.activeElement!, "d");
    expect(document.activeElement?.textContent).toBe("Delete");
    key(document.activeElement!, "Escape");
    expect(menu.hidden).toBe(true);
    expect(document.activeElement).toBe(target);
  });

  it("opens from the keyboard and toggles checkable items", () => {
    document.body.innerHTML = markup;
    const onSelect = vi.fn();
    document.body.addEventListener("mi:select", (e) => onSelect((e as CustomEvent).detail));
    init();
    const target = $("[data-mi-context-menu]");
    target.focus();
    key(target, "F10", { shiftKey: true });
    expect($("[role=menu]").hidden).toBe(false);
    $<HTMLButtonElement>("[role=menuitemcheckbox]").click();
    expect($("[role=menuitemcheckbox]").getAttribute("aria-checked")).toBe("true");
    expect(onSelect).toHaveBeenCalledWith({ value: "grid", checked: true });
    expect($("[role=menu]").hidden).toBe(true);
  });
});

describe("popover (scripted fallback)", () => {
  it("toggles from its trigger, moves focus in and back, and closes on Escape and outside click", () => {
    document.body.innerHTML = `<button id="t" popovertarget="p">Share</button><button id="out">Elsewhere</button>
      <div id="p" class="mi-popover-panel" popover role="dialog" aria-label="Share">
        <div data-part="header"><button data-part="close" popovertarget="p" popovertargetaction="hide">x</button></div>
        <div data-part="body"><input id="email"></div>
      </div>`;
    init();
    const trigger = $<HTMLButtonElement>("#t");
    const panel = $("#p");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(panel.hidden).toBe(true);
    trigger.focus();
    trigger.click();
    expect(panel.hidden).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement?.id).toBe("email");
    key(panel, "Escape");
    expect(panel.hidden).toBe(true);
    expect(document.activeElement).toBe(trigger);
    trigger.click();
    $("#out").dispatchEvent(new Event("pointerdown", { bubbles: true }));
    expect(panel.hidden).toBe(true);
    trigger.click();
    $<HTMLButtonElement>("[data-part=close]").click();
    expect(panel.hidden).toBe(true);
  });
});
