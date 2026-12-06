import { bindDialogDismiss, closeDialog, openDialog } from "@motifspan/dom";
import type { Magics } from "./types.ts";

/** Event a `[data-ms-open]` trigger sends to its dialog. */
export const OPEN_REQUEST = "ms:request-open";

/**
 * Lets any element with `data-ms-open="<dialog id>"` open an Alpine dialog,
 * even when it sits outside the dialog's x-data scope. One delegated listener
 * per document; returns a teardown.
 */
export function bindDialogTriggers(doc: Document): () => void {
  const onClick = (event: MouseEvent) => {
    const trigger = (event.target as Element | null)?.closest?.<HTMLElement>("[data-ms-open]");
    if (!trigger) return;
    const dialog = doc.getElementById(trigger.dataset.msOpen ?? "");
    if (dialog instanceof HTMLDialogElement) dialog.dispatchEvent(new CustomEvent(OPEN_REQUEST, { detail: { trigger } }));
  };
  doc.addEventListener("click", onClick);
  return () => doc.removeEventListener("click", onClick);
}

export interface DialogOptions {
  open?: boolean;
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  lockScroll?: boolean;
}

/**
 * `x-data="msDialog()"` on a native `<dialog>`, or on a wrapper with a
 * `<dialog x-ref="dialog">` inside. `open` is reactive: set it, or call
 * show() / hide() / toggle().
 */
export function msDialog(options: DialogOptions = {}) {
  let teardown: (() => void) | undefined;
  return {
    open: options.open ?? false,
    init(this: Magics & { open: boolean }) {
      const dialog = this.$el instanceof HTMLDialogElement ? this.$el : this.$refs.dialog;
      if (!(dialog instanceof HTMLDialogElement)) {
        console.warn("[motifspan] msDialog goes on a <dialog>, or needs a <dialog x-ref=\"dialog\"> inside it.");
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
      // `[data-ms-open="<id>"]` triggers anywhere on the page (see bindDialogTriggers).
      const onRequest = () => {
        this.open = true;
      };
      dialog.addEventListener("close", onClose);
      dialog.addEventListener(OPEN_REQUEST, onRequest);
      teardown = () => {
        unbind();
        dialog.removeEventListener("close", onClose);
        dialog.removeEventListener(OPEN_REQUEST, onRequest);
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
