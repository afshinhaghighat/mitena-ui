import { rovingIndex } from "@motifspan/core";
import { bindings, type Bindings, type Magics } from "./types.ts";

type MenuThis = Magics & { open: boolean; uid: string; items(): HTMLElement[]; focusItem(which: "first" | "last"): void };

/**
 * Menu button.
 *   <div x-data="msMenu()" class="ms-menu">
 *     <button x-bind="button" class="ms-button">Actions</button>
 *     <div x-bind="menu"><button x-bind="item('edit')">Edit</button>…</div>
 *   </div>
 * Selecting an item dispatches `ms-select` with `{ value }`.
 */
export function msMenu() {
  // `$el` is relative to the element being evaluated, so keep the root here.
  let root: HTMLElement;
  return {
    open: false,
    uid: "",
    init(this: MenuThis) {
      root = this.$el;
      this.uid = this.$id("ms-menu");
      root.classList.add("ms-menu");
    },
    items(this: MenuThis): HTMLElement[] {
      return Array.from(root.querySelectorAll<HTMLElement>('[role="menuitem"]')).filter((el) => !el.hasAttribute("disabled") && el.getAttribute("aria-disabled") !== "true");
    },
    focusItem(this: MenuThis, which: "first" | "last") {
      // After Alpine flushes the `hidden` binding; $nextTick can wait for an unrelated flush.
      setTimeout(() => {
        const items = this.items();
        (which === "first" ? items[0] : items[items.length - 1])?.focus();
      }, 0);
    },
    close(this: MenuThis, returnFocus = true) {
      this.open = false;
      if (returnFocus) root.querySelector<HTMLElement>('[aria-haspopup="menu"]')?.focus();
    },
    get button(): Bindings {
      const self = this as unknown as MenuThis & { close(f?: boolean): void };
      return bindings({
        type: "button",
        "aria-haspopup": "menu",
        ":aria-expanded": () => String(self.open),
        ":aria-controls": () => `${self.uid}-list`,
        "@click"() {
          self.open = !self.open;
          if (self.open) self.focusItem("first");
        },
        "@keydown"(event: KeyboardEvent) {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          self.open = true;
          self.focusItem(event.key === "ArrowDown" ? "first" : "last");
        },
      });
    },
    get menu(): Bindings {
      const self = this as unknown as MenuThis & { close(f?: boolean): void };
      return bindings({
        role: "menu",
        ":id": () => `${self.uid}-list`,
        ":hidden": () => !self.open,
        "@click.outside"(event: MouseEvent) {
          // The menu button sits outside the list; its own click toggles.
          if (self.open && !root.contains(event.target as Node)) self.close(false);
        },
        "@keydown"(event: KeyboardEvent) {
          if (event.key === "Escape") {
            event.preventDefault();
            self.close();
            return;
          }
          if (event.key === "Tab") {
            self.close(false);
            return;
          }
          const items = self.items();
          const next = rovingIndex({ key: event.key, current: items.indexOf(event.target as HTMLElement), count: items.length, orientation: "vertical" });
          if (next === null) return;
          event.preventDefault();
          items[next]!.focus();
        },
      });
    },
    item(this: MenuThis & { close(f?: boolean): void }, value: string): Bindings {
      const self = this;
      return bindings({
        role: "menuitem",
        tabindex: "-1",
        "data-value": value,
        "@click"() {
          self.$dispatch("ms-select", { value });
          self.close();
        },
      });
    },
  };
}
