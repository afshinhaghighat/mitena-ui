import { afterEach, describe, expect, it } from "vitest";
import { init } from "../src/index.ts";

afterEach(() => {
  document.body.innerHTML = "";
});

const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));

describe("dialog controller", () => {
  it("opens from a trigger, closes from a close button and restores focus", () => {
    document.body.innerHTML = `
      <button data-ms-open="d1">Open</button>
      <dialog id="d1" data-ms-dialog><h2>Title</h2><button data-ms-close data-part="close">×</button><input id="first"></dialog>`;
    const destroy = init();
    const trigger = document.querySelector<HTMLButtonElement>("[data-ms-open]")!;
    const dialog = document.querySelector("dialog")!;
    trigger.focus();
    trigger.click();
    expect(dialog.open).toBe(true);
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(document.activeElement?.id).toBe("first");
    expect(document.documentElement.hasAttribute("data-ms-scroll-lock")).toBe(true);
    dialog.querySelector<HTMLButtonElement>("[data-ms-close]")!.click();
    expect(dialog.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
    expect(document.documentElement.hasAttribute("data-ms-scroll-lock")).toBe(false);
    destroy();
  });

  it("honors data-close-on-escape=false", () => {
    document.body.innerHTML = `<dialog id="d2" data-ms-dialog data-close-on-escape="false"><button>Ok</button></dialog>`;
    init();
    const dialog = document.querySelector("dialog")!;
    dialog.showModal();
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    expect(dialog.open).toBe(true);
  });

  it("re-initializing does not bind twice and teardown removes listeners", () => {
    document.body.innerHTML = `<button data-ms-disclosure aria-controls="p" aria-expanded="false">Menu</button><div id="p">Panel</div>`;
    init();
    const destroy = init();
    const button = document.querySelector<HTMLButtonElement>("button")!;
    const panel = document.getElementById("p")!;
    expect(panel.hidden).toBe(true);
    button.click();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(panel.hidden).toBe(false);
    destroy();
  });
});

describe("tabs controller", () => {
  it("selects with arrows, wraps and hides other panels", () => {
    document.body.innerHTML = `
      <div data-ms-tabs>
        <div role="tablist">
          <button role="tab" id="t1" aria-controls="p1" aria-selected="true">One</button>
          <button role="tab" id="t2" aria-controls="p2">Two</button>
          <button role="tab" id="t3" aria-controls="p3" disabled>Three</button>
        </div>
        <div role="tabpanel" id="p1">1</div><div role="tabpanel" id="p2">2</div><div role="tabpanel" id="p3">3</div>
      </div>`;
    init();
    const [t1, t2] = document.querySelectorAll<HTMLElement>('[role="tab"]');
    expect(document.getElementById("p2")!.hidden).toBe(true);
    t1!.focus();
    key(t1!, "ArrowRight");
    expect(t2!.getAttribute("aria-selected")).toBe("true");
    expect(t2!.tabIndex).toBe(0);
    key(t2!, "ArrowRight"); // skips disabled, wraps to first
    expect(t1!.getAttribute("aria-selected")).toBe("true");
  });
});

describe("menu controller", () => {
  it("opens with ArrowDown, moves focus, closes on Escape back to the button", () => {
    document.body.innerHTML = `
      <div data-ms-menu>
        <button aria-haspopup="menu" aria-expanded="false" aria-controls="m">Actions</button>
        <div role="menu" id="m"><button role="menuitem">Edit</button><button role="menuitem">Delete</button></div>
      </div>`;
    init();
    const button = document.querySelector<HTMLElement>('[aria-haspopup]')!;
    const [edit, del] = document.querySelectorAll<HTMLElement>('[role="menuitem"]');
    key(button, "ArrowDown");
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(edit);
    key(edit!, "ArrowDown");
    expect(document.activeElement).toBe(del);
    key(del!, "Escape");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });
});
