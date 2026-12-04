/**
 * Live theme preview bridge. A host page (such as the Motifspan theme editor)
 * posts messages into an iframe; the app inside applies them without a reload.
 *
 *   window.postMessage({ type: "motifspan:theme", css, theme: "dark", brand: "acme", dir: "rtl", locale: "fa" }, origin)
 */
export interface ThemePreviewMessage {
  type: "motifspan:theme";
  /** Override CSS (for example from buildOverrideCss). Empty string removes it. */
  css?: string;
  theme?: "light" | "dark" | "auto";
  brand?: string;
  dir?: "ltr" | "rtl";
  locale?: string;
}

const STYLE_ID = "ms-theme-preview";

export function isThemePreviewMessage(data: unknown): data is ThemePreviewMessage {
  return typeof data === "object" && data !== null && (data as { type?: unknown }).type === "motifspan:theme";
}

/** Applies a preview message to a document: override CSS plus scope attributes on <html>. */
export function applyThemePreview(doc: Document, message: Omit<ThemePreviewMessage, "type">): void {
  const html = doc.documentElement;
  if (message.css !== undefined) {
    let style = doc.getElementById(STYLE_ID);
    if (!message.css) style?.remove();
    else {
      if (!style) {
        style = doc.createElement("style");
        style.id = STYLE_ID;
        doc.head.append(style);
      }
      style.textContent = message.css;
    }
  }
  if (message.theme) html.setAttribute("data-ms-theme", message.theme);
  if (message.brand) html.setAttribute("data-ms-brand", message.brand);
  if (message.dir) html.setAttribute("dir", message.dir);
  if (message.locale) html.setAttribute("lang", message.locale);
  html.dispatchEvent(new CustomEvent("ms:theme-preview", { detail: message }));
}

/** Reads `?theme=&brand=&dir=&locale=` so previews can be linked. */
export function themeFromSearch(search: string): Omit<ThemePreviewMessage, "type"> {
  const params = new URLSearchParams(search);
  const pick = <T extends string>(key: string, allowed?: readonly T[]) => {
    const v = params.get(key);
    return v && (!allowed || allowed.includes(v as T)) ? (v as T) : undefined;
  };
  const out: Omit<ThemePreviewMessage, "type"> = {};
  const theme = pick("theme", ["light", "dark", "auto"] as const);
  const dir = pick("dir", ["ltr", "rtl"] as const);
  const brand = pick("brand");
  const locale = pick("locale");
  if (theme) out.theme = theme;
  if (dir) out.dir = dir;
  if (brand && /^[a-z0-9-]+$/i.test(brand)) out.brand = brand;
  if (locale && /^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(locale)) out.locale = locale;
  return out;
}

export interface ListenOptions {
  /** Origins allowed to send previews. Defaults to the page's own origin. */
  origins?: string[];
  onMessage?: (message: ThemePreviewMessage) => void;
}

/** Listens for preview messages; returns a function that stops listening. */
export function listenForThemePreview(win: Window = window, options: ListenOptions = {}): () => void {
  const origins = options.origins ?? [win.location.origin];
  const onMessage = (event: MessageEvent) => {
    if (!origins.includes(event.origin) && !origins.includes("*")) return;
    if (!isThemePreviewMessage(event.data)) return;
    applyThemePreview(win.document, event.data);
    options.onMessage?.(event.data);
  };
  win.addEventListener("message", onMessage);
  return () => win.removeEventListener("message", onMessage);
}
