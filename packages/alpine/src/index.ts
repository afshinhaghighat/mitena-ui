import { msDialog } from "./dialog.ts";
import { msDisclosure } from "./disclosure.ts";
import { msMenu } from "./menu.ts";
import { msTabs } from "./tabs.ts";
import type { AlpineLike } from "./types.ts";

export { msDialog, msDisclosure, msMenu, msTabs };
export type { DialogOptions } from "./dialog.ts";
export type { TabsOptions } from "./tabs.ts";
export type { AlpineLike } from "./types.ts";

/**
 * Alpine plugin: registers msDialog, msTabs, msDisclosure and msMenu.
 *   import Alpine from "alpinejs";
 *   import motifspan from "@motifspan/alpine";
 *   Alpine.plugin(motifspan);
 */
export default function motifspan(Alpine: AlpineLike): void {
  Alpine.data("msDialog", msDialog);
  Alpine.data("msTabs", msTabs);
  Alpine.data("msDisclosure", msDisclosure);
  Alpine.data("msMenu", msMenu);
}
