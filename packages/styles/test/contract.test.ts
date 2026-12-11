import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contracts } from "@mitena-ui/core";
import { buildCss, sources } from "@mitena-ui/tokens";

const dir = join(import.meta.dirname, "..", "src");
const css = [readFileSync(join(dir, "base.css"), "utf8"), ...readdirSync(join(dir, "components")).map((f) => readFileSync(join(dir, "components", f), "utf8"))].join("\n");
const tokenCss = buildCss(sources);
const defined = new Set([...tokenCss.matchAll(/(--mi-[\w-]+):/g)].map((m) => m[1]));

/** Optional hooks that consumers may set; every use has a fallback. */
const OPTIONAL = new Set(["--mi-container-max", "--mi-container-gutter", "--mi-gap", "--mi-grid-min", "--mi-section-space", "--mi-sidebar-width", "--mi-split", "--mi-motif-color", "--mi-motif-size", "--mi-carousel-per-view", "--mi-legend-color", "--mi-rating", "--mi-marquee-duration", "--mi-number-width", "--mi-listbox-max-height"]);

describe("styling contract", () => {
  it("only references defined tokens or documented optional hooks", () => {
    const used = new Set([...css.matchAll(/var\((--mi-[\w-]+)/g)].map((m) => m[1]!));
    const unknown = [...used].filter((v) => !defined.has(v) && !OPTIONAL.has(v));
    expect(unknown).toEqual([]);
  });

  it("styles every variant value declared by the core contracts", () => {
    const missing: string[] = [];
    for (const contract of Object.values(contracts)) {
      expect(css, `${contract.className} root class`).toContain(`.${contract.className}`);
      for (const [key, values] of Object.entries(contract.variants)) {
        for (const value of values) {
          if (value === contract.defaults[key as keyof typeof contract.defaults]) continue;
          if (!css.includes(`.${contract.className}[data-${key}="${value}"]`)) missing.push(`${contract.className} ${key}=${value}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it("uses every component token, so none is a dead knob", () => {
    const componentCss = css + tokenCss.split("Component tokens.")[1];
    const unused: string[] = [];
    for (const [group, tokens] of Object.entries(sources.components)) {
      if (group.startsWith("$") || typeof tokens !== "object") continue;
      for (const key of Object.keys(tokens)) {
        if (key.startsWith("$")) continue;
        const name = `--mi-${group}-${key}`;
        if (!componentCss.includes(`var(${name})`)) unused.push(name);
      }
    }
    expect(unused).toEqual([]);
  });

  it("keeps every rule inside a mitena cascade layer", () => {
    for (const file of readdirSync(join(dir, "components"))) {
      const text = readFileSync(join(dir, "components", file), "utf8").trim();
      expect(text.startsWith("@layer mitena.components {"), file).toBe(true);
    }
  });
});
