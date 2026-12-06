import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";

const css = readdirSync("dist/assets").filter((f) => f.endsWith(".css")).map((f) => readFileSync(`dist/assets/${f}`, "utf8")).join("");
assert.match(css, /\.mi-button/, "Mitena component CSS is bundled");
assert.match(css, /--mi-surface/, "tokens are bundled");
assert.match(css, /@layer components\{@layer mitena|@layer components\s*\{\s*@layer mitena|components\.mitena/, "Mitena layers sit inside Tailwind's components layer");
assert.ok(css.indexOf("@layer theme") < css.indexOf("utilities"), "Tailwind layer order is kept");
for (const utility of ["bg-mi-surface", "text-mi-brand-700", "font-mi-heading", "text-mi-text-muted"]) {
  assert.ok(css.includes(`.${utility}`), `${utility} utility is generated from the Mitena theme`);
}
assert.match(css, /--mi-brand-700/, "brand ramp utilities read the live --mi-* variables");
assert.match(css, /data-mi-theme=dark/, "mi-dark: variant compiles to the theme attribute");
assert.match(css, /dir=rtl/, "mi-rtl: variant compiles to the dir attribute");
assert.match(css, /aria-expanded=true/, "mi-open: variant compiles to the open states");
console.log("tailwind-vite: Tailwind v4 theme, variants and layered components work together");
