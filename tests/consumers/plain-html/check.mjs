import { existsSync, readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";

const assets = readdirSync("dist/assets");
assert.ok(assets.some((f) => f.endsWith(".css")), "CSS bundled from @mitena-ui/styles");
assert.ok(assets.some((f) => f.endsWith(".js")), "DOM behavior bundled from @mitena-ui/dom");
// No-build usage: the files a CDN would serve must be in the package.
for (const file of ["node_modules/@mitena-ui/styles/dist/mitena.css", "node_modules/@mitena-ui/dom/dist/mitena-dom.iife.js"]) {
  assert.ok(existsSync(file), `${file} is published`);
}
assert.match(readFileSync("node_modules/@mitena-ui/dom/dist/mitena-dom.iife.js", "utf8"), /window\.Mitena/, "IIFE build exposes window.Mitena");
console.log("plain-html: bundled build and no-build CDN files both work");
