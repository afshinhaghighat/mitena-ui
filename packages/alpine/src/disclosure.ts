import { bindings, type Bindings, type Magics } from "./types.ts";

type DisclosureThis = Magics & { open: boolean; uid: string };

/**
 *   <div x-data="msDisclosure()">
 *     <button x-bind="trigger">Details</button>
 *     <div x-bind="panel">…</div>
 *   </div>
 */
export function msDisclosure(options: { open?: boolean } = {}) {
  return {
    open: options.open ?? false,
    uid: "",
    init(this: DisclosureThis) {
      this.uid = this.$id("ms-disclosure");
      this.$watch("open", (open) => this.$dispatch("ms-toggle", { open }));
    },
    toggle(this: DisclosureThis) {
      this.open = !this.open;
    },
    get trigger(): Bindings {
      const self = this as unknown as DisclosureThis;
      return bindings({
        type: "button",
        ":aria-expanded": () => String(self.open),
        ":aria-controls": () => `${self.uid}-panel`,
        "@click"() {
          self.open = !self.open;
        },
      });
    },
    get panel(): Bindings {
      const self = this as unknown as DisclosureThis;
      return bindings({
        ":id": () => `${self.uid}-panel`,
        ":hidden": () => !self.open,
      });
    },
  };
}
