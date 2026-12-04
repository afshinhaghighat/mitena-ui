let counter = 0;

/** A unique id for wiring labels and ARIA attributes. */
export function nextId(prefix = "ms"): string {
  counter += 1;
  return `${prefix}-${counter}`;
}
