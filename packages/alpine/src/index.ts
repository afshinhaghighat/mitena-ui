import { bindDialogTriggers, miDialog, OPEN_REQUEST } from "./dialog.ts";
import { miDisclosure } from "./disclosure.ts";
import { miMenu } from "./menu.ts";
import { miTabs } from "./tabs.ts";
import type { AlpineLike } from "./types.ts";

export { bindDialogTriggers, miDialog, miDisclosure, miMenu, miTabs, OPEN_REQUEST };
export type { DialogOptions } from "./dialog.ts";
export type { TabsOptions } from "./tabs.ts";
export type { AlpineLike } from "./types.ts";

/**
 * Alpine plugin: registers miDialog, miTabs, miDisclosure and miMenu, and
 * lets `[data-mi-open="<id>"]` buttons open dialogs from anywhere on the page.
 *   import Alpine from "alpinejs";
 *   import mitena from "@mitena-ui/alpine";
 *   Alpine.plugin(mitena);
 */
export default function mitena(Alpine: AlpineLike): void {
  Alpine.data("miDialog", miDialog);
  Alpine.data("miTabs", miTabs);
  Alpine.data("miDisclosure", miDisclosure);
  Alpine.data("miMenu", miMenu);
  if (typeof document !== "undefined" && !triggersBound.has(document)) {
    triggersBound.add(document);
    bindDialogTriggers(document);
  }
}

const triggersBound = new WeakSet<Document>();
