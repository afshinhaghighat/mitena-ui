/**
 * Placement math for floating UI (popovers, context menus). Works on plain
 * rectangles so every adapter and the DOM controllers share one behaviour:
 * prefer the requested side, flip when it does not fit, then clamp inside the
 * viewport with a small margin.
 */

export type Side = "top" | "bottom" | "left" | "right";
export type Align = "start" | "center" | "end";
export type Placement = Side | `${Side}-${"start" | "end"}`;

export interface BoxRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FloatingResult {
  x: number;
  y: number;
  placement: Placement;
}

const OPPOSITE: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };

export function parsePlacement(placement: Placement): { side: Side; align: Align } {
  const [side, align] = placement.split("-") as [Side, "start" | "end" | undefined];
  return { side, align: align ?? "center" };
}

function position(anchor: BoxRect, size: { width: number; height: number }, side: Side, align: Align, offset: number, rtl: boolean) {
  const vertical = side === "top" || side === "bottom";
  let x: number;
  let y: number;
  if (vertical) {
    y = side === "bottom" ? anchor.y + anchor.height + offset : anchor.y - size.height - offset;
    const start = rtl ? anchor.x + anchor.width - size.width : anchor.x;
    const end = rtl ? anchor.x : anchor.x + anchor.width - size.width;
    x = align === "start" ? start : align === "end" ? end : anchor.x + (anchor.width - size.width) / 2;
  } else {
    x = side === "right" ? anchor.x + anchor.width + offset : anchor.x - size.width - offset;
    y = align === "start" ? anchor.y : align === "end" ? anchor.y + anchor.height - size.height : anchor.y + (anchor.height - size.height) / 2;
  }
  return { x, y };
}

function fits(p: { x: number; y: number }, size: { width: number; height: number }, viewport: { width: number; height: number }, side: Side, margin: number) {
  if (side === "bottom") return p.y + size.height <= viewport.height - margin;
  if (side === "top") return p.y >= margin;
  if (side === "right") return p.x + size.width <= viewport.width - margin;
  return p.x >= margin;
}

/**
 * Where to put a floating element of `size` next to `anchor`. Logical sides:
 * `start`/`end` alignment follow the writing direction when `rtl` is set, and
 * `left`/`right` sides are mirrored too.
 */
export function computeFloating(
  anchor: BoxRect,
  size: { width: number; height: number },
  viewport: { width: number; height: number },
  { placement = "bottom-start", offset = 8, margin = 8, rtl = false, flip = true }: { placement?: Placement; offset?: number; margin?: number; rtl?: boolean; flip?: boolean } = {},
): FloatingResult {
  let { side, align } = parsePlacement(placement);
  if (rtl && (side === "left" || side === "right")) side = OPPOSITE[side];
  let p = position(anchor, size, side, align, offset, rtl);
  if (flip && !fits(p, size, viewport, side, margin)) {
    const other = OPPOSITE[side];
    const q = position(anchor, size, other, align, offset, rtl);
    if (fits(q, size, viewport, other, margin)) {
      side = other;
      p = q;
    }
  }
  const x = Math.min(Math.max(margin, p.x), Math.max(margin, viewport.width - size.width - margin));
  const y = Math.min(Math.max(margin, p.y), Math.max(margin, viewport.height - size.height - margin));
  return { x: Math.round(x), y: Math.round(y), placement: (align === "center" ? side : `${side}-${align}`) as Placement };
}

/** Context menus open at the pointer: a zero-size anchor, shifted to stay on screen. */
export function computeAtPoint(point: { x: number; y: number }, size: { width: number; height: number }, viewport: { width: number; height: number }, { margin = 8, rtl = false } = {}): { x: number; y: number } {
  let x = rtl ? point.x - size.width : point.x;
  let y = point.y;
  if (!rtl && x + size.width > viewport.width - margin) x = point.x - size.width;
  if (rtl && x < margin) x = point.x;
  if (y + size.height > viewport.height - margin) y = point.y - size.height;
  x = Math.min(Math.max(margin, x), Math.max(margin, viewport.width - size.width - margin));
  y = Math.min(Math.max(margin, y), Math.max(margin, viewport.height - size.height - margin));
  return { x: Math.round(x), y: Math.round(y) };
}
