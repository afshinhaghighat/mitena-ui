export type Orientation = "horizontal" | "vertical" | "both";
export type Direction = "ltr" | "rtl";

/**
 * Next index for roving focus (tabs, menus, segmented controls, radio groups).
 * Honors orientation, RTL (ArrowLeft moves forward in RTL), Home/End and wraps.
 * Returns `null` when the key is not a navigation key.
 */
export function rovingIndex(options: {
  key: string;
  current: number;
  count: number;
  orientation?: Orientation;
  dir?: Direction;
  loop?: boolean;
  isDisabled?: (index: number) => boolean;
}): number | null {
  const { key, current, count, orientation = "horizontal", dir = "ltr", loop = true, isDisabled } = options;
  if (count <= 0) return null;
  const horizontal = orientation !== "vertical";
  const vertical = orientation !== "horizontal";
  let step = 0;
  let target: number | null = null;
  if (key === "Home") target = 0;
  else if (key === "End") target = count - 1;
  else if (horizontal && key === "ArrowRight") step = dir === "rtl" ? -1 : 1;
  else if (horizontal && key === "ArrowLeft") step = dir === "rtl" ? 1 : -1;
  else if (vertical && key === "ArrowDown") step = 1;
  else if (vertical && key === "ArrowUp") step = -1;
  else return null;

  if (target !== null) {
    const dirStep = target === 0 ? 1 : -1;
    for (let i = 0, idx = target; i < count; i++, idx += dirStep) if (!isDisabled?.(idx)) return idx;
    return current;
  }
  let idx = current;
  for (let i = 0; i < count; i++) {
    idx += step;
    if (idx < 0 || idx >= count) {
      if (!loop) return current;
      idx = (idx + count) % count;
    }
    if (!isDisabled?.(idx)) return idx;
  }
  return current;
}

/** Whether a keyboard event should dismiss an overlay. */
export function isDismissKey(key: string): boolean {
  return key === "Escape" || key === "Esc";
}
