import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { contracts } from "@motifspan/core";
import { buildCss, sources } from "@motifspan/tokens";

const dir = join(import.meta.dirname, "..", "src");
const css = [readFileSync(join(dir, "base.css"), "utf8"), ...readdirSync(join(dir, "components")).map((f) => readFileSync(join(dir, "components", f), "utf8"))].join("\n");
const tokenCss = buildCss(sources);
const defined = new Set([...tokenCss.matchAll(/(--ms-[\w-]+):/g)].map((m) => m[1]));

/** Optional hooks that consumers may set; every use has a fallback. */
const OPTIONAL = new Set(["--ms-container-max", "--ms-container-gutter", "--ms-gap", "--ms-grid-min", "--ms-section-space", "--ms-sidebar-width", "--ms-split", "--ms-motif-color", "--ms-motif-size"]);

describe("styling contract", () => {
  it("only references defined tokens or documented optional hooks", () => {
    const used = new Set([...css.matchAll(/var\((--ms-[\w-]+)/g)].map((m) => m[1]!));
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

  it("keeps every rule inside a motifspan cascade layer", () => {
    for (const file of readdirSync(join(dir, "components"))) {
      const text = readFileSync(join(dir, "components", file), "utf8").trim();
      expect(text.startsWith("@layer motifspan.components {"), file).toBe(true);
    }
  });
});
