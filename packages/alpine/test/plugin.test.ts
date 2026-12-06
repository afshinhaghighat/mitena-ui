import Alpine from "alpinejs";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import motifspan from "../src/index.ts";

const tick = () => new Promise((r) => setTimeout(r, 0));

beforeAll(() => {
  (window as any).Alpine = Alpine;
  Alpine.plugin(motifspan);
  Alpine.start();
});

afterEach(() => {
  document.body.innerHTML = "";
});

async function mount(html: string) {
  const host = document.createElement("div");
  host.innerHTML = html;
  document.body.append(host);
  // Alpine.start() observes the DOM and initializes the new tree.
  await tick();
  return host;
}

describe("msDialog", () => {
  it("opens from show(), closes from hide() and restores focus", async () => {
    const host = await mount(`
      <div x-data="msDialog()">
        <button id="open" @click="show()">Open</button>
        <dialog x-ref="dialog"><input id="name"><button id="close" @click="hide()">Close</button></dialog>
      </div>`);
    const opener = host.querySelector<HTMLButtonElement>("#open")!;
    const dialog = host.querySelector("dialog")!;
    opener.focus();
    opener.click();
    await tick();
    expect(dialog.open).toBe(true);
    expect(dialog.classList.contains("ms-dialog")).toBe(true);
    expect(document.activeElement?.id).toBe("name");
    host.querySelector<HTMLButtonElement>("#close")!.click();
    await tick();
    expect(dialog.open).toBe(false);
    expect(document.activeElement).toBe(opener);
  });

  it("can sit on the <dialog> itself and opens from a data-ms-open trigger elsewhere", async () => {
    const host = await mount(`
      <button id="trigger" data-ms-open="standalone">Open</button>
      <dialog id="standalone" x-data="msDialog()"><input id="field"><button data-ms-close>Close</button></dialog>`);
    const trigger = host.querySelector<HTMLButtonElement>("#trigger")!;
    const dialog = host.querySelector("dialog")!;
    trigger.focus();
    trigger.click();
    await tick();
    expect(dialog.open).toBe(true);
    expect(document.activeElement?.id).toBe("field");
    host.querySelector<HTMLButtonElement>("[data-ms-close]")!.click();
    await tick();
    expect(dialog.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it("syncs state when the dialog is dismissed with Escape", async () => {
    const host = await mount(`<div x-data="msDialog({ open: true })"><span x-text="open"></span><dialog x-ref="dialog"><button>x</button></dialog></div>`);
    await tick();
    const dialog = host.querySelector("dialog")!;
    expect(dialog.open).toBe(true);
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    await tick();
    expect(dialog.open).toBe(false);
    expect(host.querySelector("span")!.textContent).toBe("false");
  });

  it("keeps the dialog open on Escape when closeOnEscape is false", async () => {
    const host = await mount(`<div x-data="msDialog({ open: true, closeOnEscape: false })"><dialog x-ref="dialog"><button>x</button></dialog></div>`);
    await tick();
    const dialog = host.querySelector("dialog")!;
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    await tick();
    expect(dialog.open).toBe(true);
  });
});

describe("msTabs", () => {
  const markup = `
    <div x-data="msTabs()">
      <div x-bind="tablist('Account')">
        <button x-bind="tab('profile')">Profile</button>
        <button x-bind="tab('team')" disabled>Team</button>
        <button x-bind="tab('billing')">Billing</button>
      </div>
      <div x-bind="panel('profile')">P</div>
      <div x-bind="panel('team')">T</div>
      <div x-bind="panel('billing')">B</div>
    </div>`;

  it("selects the first tab and wires ARIA", async () => {
    const host = await mount(markup);
    const tabs = host.querySelectorAll<HTMLElement>('[role="tab"]');
    const panels = host.querySelectorAll<HTMLElement>('[role="tabpanel"]');
    expect(host.querySelector('[role="tablist"]')!.getAttribute("aria-label")).toBe("Account");
    expect(tabs[0]!.getAttribute("aria-selected")).toBe("true");
    expect(tabs[0]!.getAttribute("aria-controls")).toBe(panels[0]!.id);
    expect(panels[0]!.getAttribute("aria-labelledby")).toBe(tabs[0]!.id);
    expect(panels[2]!.hidden).toBe(true);
  });

  it("moves with arrow keys, skipping disabled tabs", async () => {
    const host = await mount(markup);
    const tabs = host.querySelectorAll<HTMLElement>('[role="tab"]');
    tabs[0]!.focus();
    tabs[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await tick();
    expect(tabs[2]!.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(tabs[2]);
    expect(host.querySelectorAll<HTMLElement>('[role="tabpanel"]')[2]!.hidden).toBe(false);
  });

  it("dispatches ms-change", async () => {
    const host = await mount(markup);
    let value: string | undefined;
    host.addEventListener("ms-change", (e) => (value = (e as CustomEvent).detail.value));
    host.querySelectorAll<HTMLElement>('[role="tab"]')[2]!.click();
    await tick();
    expect(value).toBe("billing");
  });
});

describe("msDisclosure", () => {
  it("toggles the panel and aria-expanded", async () => {
    const host = await mount(`<div x-data="msDisclosure()"><button x-bind="trigger">More</button><div x-bind="panel">Hidden</div></div>`);
    const button = host.querySelector("button")!;
    const panel = host.querySelector<HTMLElement>("[x-data] > div")!;
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(button.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.hidden).toBe(true);
    button.click();
    await tick();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(panel.hidden).toBe(false);
  });
});

describe("msMenu", () => {
  const markup = `
    <div x-data="msMenu()">
      <button x-bind="button">Actions</button>
      <div x-bind="menu">
        <button x-bind="item('edit')">Edit</button>
        <button x-bind="item('archive')">Archive</button>
      </div>
    </div>`;

  it("opens, focuses the first item and moves with arrows", async () => {
    const host = await mount(markup);
    const button = host.querySelector<HTMLElement>('[aria-haspopup="menu"]')!;
    const items = host.querySelectorAll<HTMLElement>('[role="menuitem"]');
    button.click();
    await tick();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(items[0]);
    items[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    expect(document.activeElement).toBe(items[1]);
  });

  it("selects an item, dispatches ms-select and returns focus", async () => {
    const host = await mount(markup);
    let value: string | undefined;
    host.addEventListener("ms-select", (e) => (value = (e as CustomEvent).detail.value));
    const button = host.querySelector<HTMLElement>('[aria-haspopup="menu"]')!;
    button.click();
    await tick();
    host.querySelectorAll<HTMLElement>('[role="menuitem"]')[1]!.click();
    await tick();
    expect(value).toBe("archive");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(button);
  });

  it("closes on Escape", async () => {
    const host = await mount(markup);
    const button = host.querySelector<HTMLElement>('[aria-haspopup="menu"]')!;
    button.click();
    await tick();
    host.querySelector('[role="menuitem"]')!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await tick();
    expect(button.getAttribute("aria-expanded")).toBe("false");
  });
});
