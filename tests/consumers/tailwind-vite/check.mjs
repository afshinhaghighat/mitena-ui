import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";

const css = readdirSync("dist/assets").filter((f) => f.endsWith(".css")).map((f) => readFileSync(`dist/assets/${f}`, "utf8")).join("");
assert.match(css, /\.ms-button/, "Motifspan component CSS is bundled");
assert.match(css, /--ms-surface/, "tokens are bundled");
assert.match(css, /@layer components\{@layer motifspan|@layer components\s*\{\s*@layer motifspan|components\.motifspan/, "Motifspan layers sit inside Tailwind's components layer");
assert.ok(css.indexOf("@layer theme") < css.indexOf("utilities"), "Tailwind layer order is kept");
for (const utility of ["bg-ms-surface", "text-ms-brand-700", "font-ms-heading", "text-ms-text-muted"]) {
  assert.ok(css.includes(`.${utility}`), `${utility} utility is generated from the Motifspan theme`);
}
assert.match(css, /--ms-brand-700/, "brand ramp utilities read the live --ms-* variables");
assert.match(css, /data-ms-theme=dark/, "ms-dark: variant compiles to the theme attribute");
assert.match(css, /dir=rtl/, "ms-rtl: variant compiles to the dir attribute");
assert.match(css, /aria-expanded=true/, "ms-open: variant compiles to the open states");
console.log("tailwind-vite: Tailwind v4 theme, variants and layered components work together");
