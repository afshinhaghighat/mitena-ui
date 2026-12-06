/**
 * Reads Mitena UI design tokens from the computed style of an element, so a
 * chart, map or editor inside a `data-mi-theme="dark"` or
 * `data-mi-brand="pomegranate"` scope picks up that scope's colors.
 */

export interface IntegrationTheme {
  text: string;
  muted: string;
  subtle: string;
  border: string;
  surface: string;
  action: string;
  font: string;
  /** Categorical series colors, brand first. */
  series: string[];
}

const SERIES_TOKENS = ["--mi-action", "--mi-color-jade-500", "--mi-color-saffron-500", "--mi-color-pomegranate-500", "--mi-color-azure-300", "--mi-color-ink-400"];

export function readTheme(el: Element = document.documentElement): IntegrationTheme {
  const style = getComputedStyle(el);
  const v = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
  return {
    text: v("--mi-text", "#0f172a"),
    muted: v("--mi-text-muted", "#475569"),
    subtle: v("--mi-text-subtle", "#64748b"),
    border: v("--mi-border", "#e2e8f0"),
    surface: v("--mi-surface-raised", "#ffffff"),
    action: v("--mi-action", "#155dfc"),
    font: v("--mi-font-body", "Inter, system-ui, sans-serif"),
    series: SERIES_TOKENS.map((t, i) => v(t, ["#155dfc", "#10b981", "#f59e0b", "#e11d48", "#7cb6ff", "#94a3b8"][i]!)),
  };
}

/** Converts any CSS color to rgba() with the given alpha, using the browser's color parser. */
export function withAlpha(color: string, alpha: number): string {
  if (typeof document === "undefined") return color;
  const ctx = document.createElement("canvas").getContext?.("2d");
  if (!ctx) return color;
  ctx.fillStyle = "#000";
  ctx.fillStyle = color;
  const hex = String(ctx.fillStyle);
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return hex.replace(/rgba?\(([^)]+?)(?:,\s*[\d.]+)?\)/, `rgba($1, ${alpha})`);
  return `rgba(${parseInt(m[1]!, 16)}, ${parseInt(m[2]!, 16)}, ${parseInt(m[3]!, 16)}, ${alpha})`;
}

/**
 * Calls `onChange` when the theme around `el` may have changed: a
 * data-mi-theme / data-mi-brand / class change on any ancestor, or the OS
 * color scheme flipping. Returns a function that stops watching.
 */
export function watchTheme(el: Element, onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  for (let node: Element | null = el; node; node = node.parentElement) {
    observer.observe(node, { attributes: true, attributeFilter: ["data-mi-theme", "data-mi-brand", "class", "style"] });
  }
  const media = typeof matchMedia === "function" ? matchMedia("(prefers-color-scheme: dark)") : null;
  media?.addEventListener?.("change", onChange);
  return () => {
    observer.disconnect();
    media?.removeEventListener?.("change", onChange);
  };
}

export const prefersReducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
