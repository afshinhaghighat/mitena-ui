import { rovingIndex, type Direction } from "@mitena-ui/core";
import { bindDialogDismiss, closeDialog, openDialog } from "./dialog.ts";
import { getFocusable } from "./focus.ts";
import { bindOnce } from "./registry.ts";
import { initCalendars, initCarousels, initDatePickers, initMegaMenus, initScrollspies, initSplitters } from "./content.ts";
import { initContextMenus, initPopovers } from "./floating.ts";
import { initCharacterCounts, initColorPickers, initComboboxes, initFileInputs, initNumberInputs, initPasswordToggles, initPinInputs, initRangeSliders, initRepeaters, initSearchBoxes, initStrongPasswords } from "./inputs.ts";

type Teardown = () => void;

function dirOf(el: Element): Direction {
  return (getComputedStyle(el).direction as Direction) === "rtl" ? "rtl" : "ltr";
}

function bool(value: string | null | undefined, fallback: boolean): boolean {
  if (value == null) return fallback;
  return value !== "false";
}

/**
 * Dialogs. Markup:
 *   <button data-mi-open="invite">Invite</button>
 *   <dialog id="invite" class="mi-dialog" data-mi-dialog> … <button data-mi-close>Close</button></dialog>
 * Options: data-close-on-escape="false", data-close-on-outside="false".
 */
export function initDialogs(root: ParentNode): Teardown[] {
  const teardowns: Teardown[] = [];
  const doc = (root as Node).ownerDocument ?? (root as Document);
  root.querySelectorAll<HTMLDialogElement>("dialog[data-mi-dialog]").forEach((dialog) => {
    const t = bindOnce(dialog, "dialog", () =>
      bindDialogDismiss(dialog, {
        closeOnEscape: bool(dialog.dataset.closeOnEscape, true),
        closeOnOutsideClick: bool(dialog.dataset.closeOnOutside, true),
      }),
    );
    if (t) teardowns.push(t);
  });
  root.querySelectorAll<HTMLElement>("[data-mi-open]").forEach((trigger) => {
    const t = bindOnce(trigger, "dialog-trigger", () => {
      const onClick = () => {
        const dialog = doc.getElementById(trigger.dataset.miOpen ?? "");
        if (dialog instanceof HTMLDialogElement) openDialog(dialog);
      };
      trigger.setAttribute("aria-haspopup", "dialog");
      trigger.addEventListener("click", onClick);
      return () => trigger.removeEventListener("click", onClick);
    });
    if (t) teardowns.push(t);
  });
  return teardowns;
}

/**
 * Disclosure. Markup:
 *   <button data-mi-disclosure aria-controls="panel" aria-expanded="false">Menu</button>
 *   <div id="panel" hidden>…</div>
 */
export function initDisclosures(root: ParentNode): Teardown[] {
  const teardowns: Teardown[] = [];
  root.querySelectorAll<HTMLElement>("[data-mi-disclosure]").forEach((button) => {
    const t = bindOnce(button, "disclosure", () => {
      const panel = () => button.ownerDocument.getElementById(button.getAttribute("aria-controls") ?? "");
      const sync = (open: boolean) => {
        button.setAttribute("aria-expanded", String(open));
        const p = panel();
        if (p) p.hidden = !open;
        button.dispatchEvent(new CustomEvent("mi:toggle", { bubbles: true, detail: { open } }));
      };
      const onClick = () => sync(button.getAttribute("aria-expanded") !== "true");
      sync(button.getAttribute("aria-expanded") === "true");
      button.addEventListener("click", onClick);
      return () => button.removeEventListener("click", onClick);
    });
    if (t) teardowns.push(t);
  });
  return teardowns;
}

/**
 * Tabs (automatic activation). Markup:
 *   <div data-mi-tabs>
 *     <div role="tablist"><button role="tab" aria-controls="p1" aria-selected="true">…</button>…</div>
 *     <div role="tabpanel" id="p1">…</div>
 *   </div>
 */
export function initTabs(root: ParentNode): Teardown[] {
  const teardowns: Teardown[] = [];
  root.querySelectorAll<HTMLElement>("[data-mi-tabs]").forEach((container) => {
    const t = bindOnce(container, "tabs", () => {
      const tabs = () => Array.from(container.querySelectorAll<HTMLElement>('[role="tab"]'));
      const select = (tab: HTMLElement, focus: boolean) => {
        for (const other of tabs()) {
          const selected = other === tab;
          other.setAttribute("aria-selected", String(selected));
          other.tabIndex = selected ? 0 : -1;
          const panel = container.ownerDocument.getElementById(other.getAttribute("aria-controls") ?? "");
          if (panel) panel.hidden = !selected;
        }
        if (focus) tab.focus();
        container.dispatchEvent(new CustomEvent("mi:change", { bubbles: true, detail: { value: tab.dataset.value ?? tab.id } }));
      };
      const initial = tabs().find((tab) => tab.getAttribute("aria-selected") === "true") ?? tabs()[0];
      if (initial) select(initial, false);
      const onClick = (event: Event) => {
        const tab = (event.target as Element).closest<HTMLElement>('[role="tab"]');
        if (tab && container.contains(tab) && !tab.hasAttribute("disabled")) select(tab, false);
      };
      const onKeyDown = (event: KeyboardEvent) => {
        const list = tabs();
        const current = list.indexOf(event.target as HTMLElement);
        if (current < 0) return;
        const tablist = container.querySelector('[role="tablist"]');
        const orientation = tablist?.getAttribute("aria-orientation") === "vertical" ? "vertical" : "horizontal";
        const next = rovingIndex({ key: event.key, current, count: list.length, orientation, dir: dirOf(container), isDisabled: (i) => list[i]!.hasAttribute("disabled") });
        if (next === null) return;
        event.preventDefault();
        select(list[next]!, true);
      };
      container.addEventListener("click", onClick);
      container.addEventListener("keydown", onKeyDown);
      return () => {
        container.removeEventListener("click", onClick);
        container.removeEventListener("keydown", onKeyDown);
      };
    });
    if (t) teardowns.push(t);
  });
  return teardowns;
}

/**
 * Menu button. Markup:
 *   <div class="mi-menu" data-mi-menu>
 *     <button aria-haspopup="menu" aria-expanded="false" aria-controls="m1">Actions</button>
 *     <div role="menu" id="m1" hidden><button role="menuitem">Edit</button>…</div>
 *   </div>
 */
export function initMenus(root: ParentNode): Teardown[] {
  const teardowns: Teardown[] = [];
  root.querySelectorAll<HTMLElement>("[data-mi-menu]").forEach((container) => {
    const t = bindOnce(container, "menu", () => {
      const button = container.querySelector<HTMLElement>('[aria-haspopup="menu"]');
      const menu = container.querySelector<HTMLElement>('[role="menu"]');
      if (!button || !menu) return () => {};
      const doc = container.ownerDocument;
      const items = () => Array.from(menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')).filter((i) => !i.hasAttribute("disabled") && i.getAttribute("aria-disabled") !== "true");
      const isOpen = () => button.getAttribute("aria-expanded") === "true";
      const setOpen = (open: boolean, focus: "first" | "last" | "button" | null) => {
        button.setAttribute("aria-expanded", String(open));
        menu.hidden = !open;
        container.toggleAttribute("data-open", open);
        if (open) {
          const list = items();
          if (focus === "first") list[0]?.focus();
          if (focus === "last") list[list.length - 1]?.focus();
        } else if (focus === "button") button.focus();
      };
      menu.hidden = true;
      items().forEach((i) => (i.tabIndex = -1));
      const onButtonClick = () => setOpen(!isOpen(), "first");
      const onButtonKey = (event: KeyboardEvent) => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          setOpen(true, event.key === "ArrowDown" ? "first" : "last");
        }
      };
      const onMenuKey = (event: KeyboardEvent) => {
        const list = items();
        const current = list.indexOf(event.target as HTMLElement);
        if (event.key === "Escape") {
          event.preventDefault();
          setOpen(false, "button");
          return;
        }
        if (event.key === "Tab") {
          setOpen(false, null);
          return;
        }
        const next = rovingIndex({ key: event.key, current, count: list.length, orientation: "vertical" });
        if (next !== null) {
          event.preventDefault();
          list[next]!.focus();
        }
      };
      const onMenuClick = (event: Event) => {
        const item = (event.target as Element).closest<HTMLElement>('[role^="menuitem"]');
        if (!item) return;
        container.dispatchEvent(new CustomEvent("mi:select", { bubbles: true, detail: { value: item.dataset.value ?? item.textContent?.trim() } }));
        setOpen(false, "button");
      };
      const onDocPointer = (event: Event) => {
        if (isOpen() && !container.contains(event.target as Node)) setOpen(false, null);
      };
      button.addEventListener("click", onButtonClick);
      button.addEventListener("keydown", onButtonKey);
      menu.addEventListener("keydown", onMenuKey);
      menu.addEventListener("click", onMenuClick);
      doc.addEventListener("pointerdown", onDocPointer);
      return () => {
        button.removeEventListener("click", onButtonClick);
        button.removeEventListener("keydown", onButtonKey);
        menu.removeEventListener("keydown", onMenuKey);
        menu.removeEventListener("click", onMenuClick);
        doc.removeEventListener("pointerdown", onDocPointer);
      };
    });
    if (t) teardowns.push(t);
  });
  return teardowns;
}

export interface InitOptions {
  dialogs?: boolean;
  disclosures?: boolean;
  tabs?: boolean;
  menus?: boolean;
  carousels?: boolean;
  calendars?: boolean;
  datePickers?: boolean;
  splitters?: boolean;
  scrollspies?: boolean;
  megaMenus?: boolean;
  /** File inputs, range sliders, color pickers, number inputs, password toggles, strong passwords, character counts, PIN inputs, repeaters, search boxes and comboboxes. */
  formControls?: boolean;
  /** Context menus and popovers. */
  floating?: boolean;
}

/**
 * Initializes every supported control under `root`. Safe to call repeatedly:
 * already-bound elements are skipped. Returns a function that removes all
 * listeners added by this call.
 */
export function init(root: ParentNode = document, options: InitOptions = {}): Teardown {
  const teardowns = [
    ...(options.dialogs === false ? [] : initDialogs(root)),
    ...(options.disclosures === false ? [] : initDisclosures(root)),
    ...(options.tabs === false ? [] : initTabs(root)),
    ...(options.menus === false ? [] : initMenus(root)),
    ...(options.carousels === false ? [] : initCarousels(root)),
    ...(options.calendars === false ? [] : initCalendars(root)),
    ...(options.datePickers === false ? [] : initDatePickers(root)),
    ...(options.splitters === false ? [] : initSplitters(root)),
    ...(options.scrollspies === false ? [] : initScrollspies(root)),
    ...(options.megaMenus === false ? [] : initMegaMenus(root)),
    ...(options.floating === false ? [] : [...initContextMenus(root), ...initPopovers(root)]),
    ...(options.formControls === false
      ? []
      : [initFileInputs, initRangeSliders, initColorPickers, initNumberInputs, initPasswordToggles, initStrongPasswords, initCharacterCounts, initPinInputs, initRepeaters, initSearchBoxes, initComboboxes].flatMap((fn) => fn(root))),
  ];
  return () => teardowns.splice(0).forEach((t) => t());
}

export { closeDialog, openDialog, getFocusable };
