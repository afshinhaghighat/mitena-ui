import { describe, expect, it } from "vitest";
import { buildTailwindBaseCss, buildTailwindThemeCss, sources, tailwindEntryFor, tailwindThemeEntries } from "../src/index.ts";

describe("Tailwind theme bridge", () => {
  it("maps component tokens to the matching Tailwind namespace", () => {
    expect(tailwindEntryFor("button.radius", "dimension")?.utility).toBe("rounded-mi-button");
    expect(tailwindEntryFor("menu.item-radius", "dimension")?.variable).toBe("--radius-mi-menu-item");
    expect(tailwindEntryFor("button.padding-x-md", "dimension")?.utility).toBe("p-mi-button-padding-x-md");
    expect(tailwindEntryFor("card.title-font-size", "dimension")?.variable).toBe("--text-mi-card-title");
    expect(tailwindEntryFor("card.shadow", "shadow")?.variable).toBe("--shadow-mi-card");
    expect(tailwindEntryFor("card.shadow-hover", "shadow")?.variable).toBe("--shadow-mi-card-hover");
    expect(tailwindEntryFor("button.font-weight", "fontWeight")?.variable).toBe("--font-weight-mi-button");
    expect(tailwindEntryFor("button.primary-bg", "color")?.utility).toBe("bg-mi-button-primary-bg");
    expect(tailwindEntryFor("card.border-width", "dimension")).toBeNull();
  });

  it("declares unique theme variables that read --mi-* properties", () => {
    const entries = tailwindThemeEntries(sources);
    expect(new Set(entries.map((e) => e.variable)).size).toBe(entries.length);
    const css = buildTailwindThemeCss(sources);
    expect(css).toContain("@theme inline {");
    expect(css).toContain("--radius-mi-button: var(--mi-button-radius);");
    expect(css).toContain("--spacing-mi-4: var(--mi-space-4);");
    expect(css).toContain("--color-mi-action: var(--mi-action);");
    expect(css).toContain("--shadow-mi-lg: var(--mi-shadow-lg);");
  });

  it("puts Tailwind's theme underneath the primitives when asked", () => {
    const css = buildTailwindBaseCss(sources, { brand: "indigo" });
    expect(css).toContain("@layer components.mitena.overrides {");
    expect(css).toContain("--mi-space-4: calc(var(--spacing, 0.25rem) * 4);");
    expect(css).toContain("--mi-radius-sm: var(--radius-md, 0.375rem);");
    expect(css).toContain("--mi-brand-600: var(--color-indigo-600, #155dfc);");
    expect(css).toMatch(/--mi-neutral-850: color-mix\(in oklab, var\(--color-gray-800\), var\(--color-gray-900\)\);/);
  });
});
