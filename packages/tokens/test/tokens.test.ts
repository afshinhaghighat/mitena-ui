import { describe, expect, it } from "vitest";
import { buildCss, buildOverrideCss, resolvedTheme, resolveTokens, sources, validateTokens, type TokenSources } from "../src/index.ts";

const clone = (): TokenSources => structuredClone(sources);

describe("token sources", () => {
  it("validate cleanly", () => {
    expect(validateTokens(sources)).toEqual([]);
  });

  it("resolve semantic roles through brand ramps", () => {
    expect(resolvedTheme(sources, "mitena", "light").action).toBe("#155dfc");
    expect(resolvedTheme(sources, "pomegranate", "light").action).toBe("#b02a42");
    expect(resolvedTheme(sources, "mitena", "dark").action).toBe("#8ec5ff");
  });

  it("resolves component aliases to semantic values", () => {
    expect(resolvedTheme(sources, "pomegranate", "light")["button.radius"]).toBe("3px");
  });

  it("reports unknown references and cycles", () => {
    const broken = clone();
    (broken.themes.light as any).surface = { $value: "{neutral.9999}" };
    expect(() => resolveTokens(broken, "mitena", "light")).toThrow(/unknown token/);
    const cyclic = clone();
    (cyclic.themes.light as any).text = { $value: "{text-muted}" };
    (cyclic.themes.light as any)["text-muted"] = { $value: "{text}" };
    const codes = validateTokens(cyclic).map((d) => d.code);
    expect(codes).toContain("MIT004");
  });

  it("flags low contrast and mismatched themes", () => {
    const low = clone();
    (low.themes.light as any)["text-muted"] = { $value: "{neutral.300}" };
    delete (low.themes.dark as any).link;
    const diagnostics = validateTokens(low);
    expect(diagnostics.find((d) => d.code === "MIT005")?.message).toMatch(/Muted text/);
    expect(diagnostics.find((d) => d.code === "MIT002")?.path).toBe("link");
  });

  it("flags invalid values", () => {
    const bad = clone();
    (bad.components as any).card.padding.$value = "lots";
    expect(validateTokens(bad).some((d) => d.code === "MIT001")).toBe(true);
  });
});

describe("CSS output", () => {
  const css = buildCss(sources);

  it("declares the cascade layer order and scopes", () => {
    expect(css).toMatch(/^\/\*.*\*\/\n\n@layer mitena\.reset, mitena\.tokens/);
    expect(css).toContain('[data-mi-brand="pomegranate"] {');
    expect(css).toContain('[data-mi-theme="dark"] [data-mi-brand]:not([data-mi-theme])');
    expect(css).toContain("--mi-action: var(--mi-brand-600);");
    expect(css).toContain("--mi-button-radius: var(--mi-radius-control);");
  });

  it("builds override CSS with brand-wide and component sections apart", () => {
    const out = buildOverrideCss({
      mitena: "0.1",
      name: "acme",
      ramps: { brand: "#2d6a4f" },
      shared: { "radius-control": "999px" },
      dark: { surface: "#0b1410" },
      components: { "button.radius": "{radius.none}" },
    });
    expect(out).toContain("@layer mitena.overrides {");
    expect(out).toMatch(/\[data-mi-brand="acme"\] \{\n {4}--mi-brand-50: #/);
    expect(out).toContain('[data-mi-brand="acme"][data-mi-theme="dark"]');
    expect(out).toContain("--mi-button-radius: var(--mi-radius-none);");
  });
});
