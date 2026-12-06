import { isPointOutside, shouldDismiss, type DismissOptions, type DismissReason } from "@mitena-ui/core";
import { captureFocus, initialFocusTarget } from "./focus.ts";

export interface DialogBehaviorOptions extends DismissOptions {
  /** Called when the dialog asks to close. Return nothing; call `close()` to actually close. */
  onDismiss?: (reason: DismissReason) => void;
  /** Lock page scroll while open (default true). */
  lockScroll?: boolean;
}

const LOCK_ATTR = "data-mi-scroll-lock";
let lockCount = 0;

function lockScroll(doc: Document) {
  lockCount++;
  doc.documentElement.setAttribute(LOCK_ATTR, "");
}
function unlockScroll(doc: Document) {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) doc.documentElement.removeAttribute(LOCK_ATTR);
}

/**
 * Wires dismissal for a native `<dialog>`: Escape (`cancel`), clicks on the
 * backdrop, and `[data-mi-close]` buttons. Because a modal `<dialog>` renders
 * in the top layer but stays in its DOM position, it inherits the theme scope
 * (`data-mi-theme`, `data-mi-brand`) and `dir` of its ancestors with no portal.
 * Returns a teardown function that removes every listener.
 */
export function bindDialogDismiss(dialog: HTMLDialogElement, options: DialogBehaviorOptions = {}): () => void {
  const dismiss = (reason: DismissReason) => {
    if (!shouldDismiss(reason, options)) return;
    if (options.onDismiss) options.onDismiss(reason);
    else closeDialog(dialog);
  };
  const onCancel = (event: Event) => {
    event.preventDefault();
    dismiss("escape");
  };
  let downOutside = false;
  const outside = (event: PointerEvent | MouseEvent) =>
    event.target === dialog && isPointOutside({ x: event.clientX, y: event.clientY }, dialog.getBoundingClientRect());
  const onPointerDown = (event: PointerEvent) => {
    downOutside = outside(event);
  };
  const onClick = (event: MouseEvent) => {
    const closeButton = (event.target as Element | null)?.closest?.("[data-mi-close]");
    if (closeButton && dialog.contains(closeButton)) {
      dismiss("close-button");
      return;
    }
    // Only treat it as outside when the press also started outside, so text
    // selection that ends on the backdrop does not close the dialog.
    if (downOutside && outside(event)) dismiss("outside");
    downOutside = false;
  };
  dialog.addEventListener("cancel", onCancel);
  dialog.addEventListener("pointerdown", onPointerDown);
  dialog.addEventListener("click", onClick);
  return () => {
    dialog.removeEventListener("cancel", onCancel);
    dialog.removeEventListener("pointerdown", onPointerDown);
    dialog.removeEventListener("click", onClick);
  };
}

const restoreMap = new WeakMap<HTMLDialogElement, { restore: () => void; locked: boolean }>();

/** Opens a dialog modally, moves focus inside and remembers where focus was. */
export function openDialog(dialog: HTMLDialogElement, options: { lockScroll?: boolean } = {}): void {
  if (dialog.open) return;
  const doc = dialog.ownerDocument;
  const restore = captureFocus(doc);
  const locked = options.lockScroll ?? true;
  if (locked) lockScroll(doc);
  restoreMap.set(dialog, { restore, locked });
  dialog.showModal();
  dialog.setAttribute("data-state", "open");
  initialFocusTarget(dialog).focus();
  dialog.dispatchEvent(new CustomEvent("mi:open", { bubbles: true }));
  dialog.addEventListener("close", () => afterClose(dialog), { once: true });
}

function afterClose(dialog: HTMLDialogElement) {
  const entry = restoreMap.get(dialog);
  restoreMap.delete(dialog);
  dialog.removeAttribute("data-state");
  if (entry?.locked) unlockScroll(dialog.ownerDocument);
  entry?.restore();
  dialog.dispatchEvent(new CustomEvent("mi:close", { bubbles: true }));
}

/** Closes a dialog; focus returns to the element that opened it. */
export function closeDialog(dialog: HTMLDialogElement, returnValue?: string): void {
  if (!dialog.open) return;
  dialog.close(returnValue);
}
