export interface Point {
  x: number;
  y: number;
}
export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * True when a pointer lands outside a box. Used for "click outside" on modal
 * dialogs, where clicks on the ::backdrop target the dialog element itself.
 */
export function isPointOutside(point: Point, rect: Rect): boolean {
  return point.x < rect.left || point.x > rect.right || point.y < rect.top || point.y > rect.bottom;
}

export interface DismissOptions {
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
}

export type DismissReason = "escape" | "outside" | "close-button" | "programmatic";

/** Decides whether a dismiss request should close, given the options. */
export function shouldDismiss(reason: DismissReason, options: DismissOptions = {}): boolean {
  if (reason === "escape") return options.closeOnEscape ?? true;
  if (reason === "outside") return options.closeOnOutsideClick ?? true;
  return true;
}
