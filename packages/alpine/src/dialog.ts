import { bindDialogDismiss, closeDialog, openDialog } from "@motifspan/dom";
import type { Magics } from "./types.ts";

export interface DialogOptions {
  open?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  lockScroll?: boolean;
}

/**
 * `x-data="msDialog()"` with a native `<dialog x-ref="dialog">` inside.
 * `open` is reactive: set it, or call show() / hide() / toggle().
 */
export function msDialog(options: DialogOptions = {}) {
  let teardown: (() => void) | undefined;
  return {
    open: options.open ?? false,
    init(this: Magics & { open: boolean }) {
      const dialog = this.$refs.dialog;
      if (!(dialog instanceof HTMLDialogElement)) {
        console.warn("[motifspan] msDialog needs a <dialog x-ref=\"dialog\"> inside it.");
        return;
      }
      dialog.classList.add("ms-dialog");
      const unbind = bindDialogDismiss(dialog, {
        closeOnEscape: options.closeOnEscape ?? true,
        closeOnOutsideClick: options.closeOnOutsideClick ?? true,
      });
      const onClose = () => {
        this.open = false;
      };
      dialog.addEventListener("close", onClose);
      teardown = () => {
        unbind();
        dialog.removeEventListener("close", onClose);
        closeDialog(dialog);
      };
      const sync = (open: boolean) => {
        if (open) openDialog(dialog, { lockScroll: options.lockScroll ?? true });
        else closeDialog(dialog);
        this.$dispatch(open ? "ms-open" : "ms-close");
      };
      this.$watch("open", sync);
      if (this.open) queueMicrotask(() => sync(true));
    },
    show(this: { open: boolean }) {
      this.open = true;
    },
    hide(this: { open: boolean }) {
      this.open = false;
    },
    toggle(this: { open: boolean }) {
      this.open = !this.open;
    },
    destroy() {
      teardown?.();
    },
  };
}
