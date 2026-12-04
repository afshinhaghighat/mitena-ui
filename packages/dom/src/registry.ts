/**
 * Bookkeeping for controllers so `init()` can run any number of times (for
 * example after Astro view transitions or HTMX swaps) without attaching
 * listeners twice, and `destroy()` removes everything it added.
 */
const bound = new WeakMap<Element, Map<string, () => void>>();

export function bindOnce(element: Element, kind: string, setup: () => () => void): (() => void) | null {
  let kinds = bound.get(element);
  if (!kinds) bound.set(element, (kinds = new Map()));
  if (kinds.has(kind)) return null;
  const teardown = setup();
  const wrapped = () => {
    teardown();
    kinds!.delete(kind);
  };
  kinds.set(kind, wrapped);
  return wrapped;
}

export function isBound(element: Element, kind: string): boolean {
  return bound.get(element)?.has(kind) ?? false;
}
