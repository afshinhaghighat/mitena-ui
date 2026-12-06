import { rovingIndex } from "@mitena-ui/core";
import { bindings, type Bindings, type Magics } from "./types.ts";

export interface TabsOptions {
  value?: string;
  orientation?: "horizontal" | "vertical";
}

type TabsThis = Magics & { value: string | undefined; uid: string; orientation: "horizontal" | "vertical" };

/**
 * Tabs with automatic activation.
 *   <div x-data="miTabs({ value: 'profile' })" class="mi-tabs">
 *     <div x-bind="tablist('Account')"><button x-bind="tab('profile')">Profile</button>…</div>
 *     <div x-bind="panel('profile')">…</div>
 *   </div>
 */
export function miTabs(options: TabsOptions = {}) {
  let root: HTMLElement;
  return {
    value: options.value as string | undefined,
    uid: "",
    orientation: options.orientation ?? "horizontal",
    init(this: TabsThis) {
      root = this.$el;
      this.uid = this.$id("mi-tabs");
      root.classList.add("mi-tabs");
      this.$watch("value", (value) => this.$dispatch("mi-change", { value }));
    },
    select(this: TabsThis, value: string) {
      this.value = value;
    },
    tablist(this: TabsThis, label: string): Bindings {
      const self = this;
      return bindings({
        role: "tablist",
        "aria-label": label,
        ":aria-orientation": () => (self.orientation === "vertical" ? "vertical" : undefined),
        "@keydown"(event: KeyboardEvent) {
          const tabs = Array.from(root.querySelectorAll<HTMLElement>('[role="tab"]'));
          const current = tabs.indexOf(event.target as HTMLElement);
          if (current < 0) return;
          const dir = getComputedStyle(root).direction === "rtl" ? "rtl" : "ltr";
          const next = rovingIndex({ key: event.key, current, count: tabs.length, orientation: self.orientation, dir, isDisabled: (i) => tabs[i]!.hasAttribute("disabled") });
          if (next === null) return;
          event.preventDefault();
          const tab = tabs[next]!;
          self.value = tab.dataset.value;
          tab.focus();
        },
      });
    },
    tab(this: TabsThis, value: string): Bindings {
      const self = this;
      return bindings({
        type: "button",
        role: "tab",
        "data-value": value,
        ":id": () => `${self.uid}-tab-${value}`,
        ":aria-controls": () => `${self.uid}-panel-${value}`,
        ":aria-selected": () => String(self.value === value),
        ":tabindex": () => (self.value === value ? 0 : -1),
        "@click"() {
          self.value = value;
        },
        // Without an initial value, the first enabled tab wins.
        "x-init"(this: Magics) {
          if (self.value === undefined && !this.$el.hasAttribute("disabled")) self.value = value;
        },
      });
    },
    panel(this: TabsThis, value: string): Bindings {
      const self = this;
      return bindings({
        role: "tabpanel",
        tabindex: "0",
        ":id": () => `${self.uid}-panel-${value}`,
        ":aria-labelledby": () => `${self.uid}-tab-${value}`,
        ":hidden": () => self.value !== value,
      });
    },
  };
}
