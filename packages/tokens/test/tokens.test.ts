import { describe, expect, it } from "vitest";
import { buildCss, buildOverrideCss, resolvedTheme, resolveTokens, sources, validateTokens, type TokenSources } from "../src/index.ts";

const clone = (): TokenSources => structuredClone(sources);

describe("token sources", () => {
  it("validate cleanly", () => {
    expect(validateTokens(sources)).toEqual([]);
  });

  it("resolve semantic roles through brand ramps", () => {
    expect(resolvedTheme(sources, "motif", "light").action).toBe("#155dfc");
    expect(resolvedTheme(sources, "pomegranate", "light").action).toBe("#b02a42");
    expect(resolvedTheme(sources, "motif", "dark").action).toBe("#8ec5ff");
  });

  it("resolves component aliases to semantic values", () => {
    expect(resolvedTheme(sources, "pomegranate", "light")["button.radius"]).toBe("3px");
  });

  it("reports unknown references and cycles", () => {
    const broken = clone();
    (broken.themes.light as any).surface = { $value: "{neutral.9999}" };
    expect(() => resolveTokens(broken, "motif", "light")).toThrow(/unknown token/);
    const cyclic = clone();
    (cyclic.themes.light as any).text = { $value: "{text-muted}" };
    (cyclic.themes.light as any)["text-muted"] = { $value: "{text}" };
    const codes = validateTokens(cyclic).map((d) => d.code);
    expect(codes).toContain("MST004");
  });

  it("flags low contrast and mismatched themes", () => {
    const low = clone();
    (low.themes.light as any)["text-muted"] = { $value: "{neutral.300}" };
    delete (low.themes.dark as any).link;
    const diagnostics = validateTokens(low);
    expect(diagnostics.find((d) => d.code === "MST005")?.message).toMatch(/Muted text/);
    expect(diagnostics.find((d) => d.code === "MST002")?.path).toBe("link");
  });

  it("flags invalid values", () => {
    const bad = clone();
    (bad.components as any).card.padding.$value = "lots";
    expect(validateTokens(bad).some((d) => d.code === "MST001")).toBe(true);
  });
});

describe("CSS output", () => {
  const css = buildCss(sources);

  it("declares the cascade layer order and scopes", () => {
    expect(css).toMatch(/^\/\*.*\*\/\n\n@layer motifspan\.reset, motifspan\.tokens/);
    expect(css).toContain('[data-ms-brand="pomegranate"] {');
    expect(css).toContain('[data-ms-theme="dark"] [data-ms-brand]:not([data-ms-theme])');
    expect(css).toContain("--ms-action: var(--ms-brand-600);");
    expect(css).toContain("--ms-button-radius: var(--ms-radius-control);");
  });

  it("builds override CSS with brand-wide and component sections apart", () => {
    const out = buildOverrideCss({
      motifspan: "0.1",
      name: "acme",
      ramps: { brand: "#2d6a4f" },
      shared: { "radius-control": "999px" },
      dark: { surface: "#0b1410" },
      components: { "button.radius": "{radius.none}" },
    });
    expect(out).toContain("@layer motifspan.overrides {");
    expect(out).toMatch(/\[data-ms-brand="acme"\] \{\n {4}--ms-brand-50: #/);
    expect(out).toContain('[data-ms-brand="acme"][data-ms-theme="dark"]');
    expect(out).toContain("--ms-button-radius: var(--ms-radius-none);");
  });
});
