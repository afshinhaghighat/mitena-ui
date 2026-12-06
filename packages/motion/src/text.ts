/** Splits text into user-perceived characters (keeps emoji and combined marks whole). */
export function graphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(seg.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

/** Splits text into words and the spaces between them, so pieces join back to the original. */
export function words(text: string): string[] {
  return text.split(/(\s+)/).filter((w) => w.length > 0);
}

export const isSpace = (piece: string) => /^\s+$/.test(piece);

export const prefersReducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
