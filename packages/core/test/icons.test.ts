import { describe, expect, it } from "vitest";
import { iconSvg, icons } from "../src/icons.ts";

describe("icons", () => {
  it("renders a hidden 24px-grid svg with Lucide markup", () => {
    const svg = iconSvg("x");
    expect(svg).toMatch(/^<svg [^>]*viewBox="0 0 24 24"[^>]*aria-hidden="true"/);
    expect(svg).toContain(icons.x);
    expect(svg.endsWith("</svg>")).toBe(true);
  });

  it("adds and escapes extra attributes", () => {
    expect(iconSvg("search", { "data-part": "icon", title: 'a"b' })).toContain(' data-part="icon" title="a&quot;b"');
  });
});
