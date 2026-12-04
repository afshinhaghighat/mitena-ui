/**
 * Focus helpers. They take elements as arguments and never touch globals at
 * import time, so importing this module during SSR is safe.
 */
export const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "summary",
  "[contenteditable]:not([contenteditable='false'])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

export function getFocusable(container: ParentNode): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute("inert") && !el.closest("[inert]") && el.getAttribute("aria-hidden") !== "true",
  );
}

/**
 * Picks the element to focus when an overlay opens: an explicit
 * `[autofocus]`/`[data-autofocus]`, else the first focusable control that is
 * not a close button, else the container itself.
 */
export function initialFocusTarget(container: HTMLElement): HTMLElement {
  const explicit = container.querySelector<HTMLElement>("[autofocus], [data-autofocus]");
  if (explicit) return explicit;
  const focusable = getFocusable(container);
  return focusable.find((el) => el.dataset.part !== "close") ?? focusable[0] ?? container;
}

/** Remembers the active element and restores it later, if it still exists. */
export function captureFocus(doc: Document): () => void {
  const previous = doc.activeElement as HTMLElement | null;
  return () => {
    if (previous && previous.isConnected && typeof previous.focus === "function") previous.focus({ preventScroll: true });
  };
}
