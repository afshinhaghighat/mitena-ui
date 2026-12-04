import { existsSync, readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";

const assets = readdirSync("dist/assets");
assert.ok(assets.some((f) => f.endsWith(".css")), "CSS bundled from @motifspan/styles");
assert.ok(assets.some((f) => f.endsWith(".js")), "DOM behavior bundled from @motifspan/dom");
// No-build usage: the files a CDN would serve must be in the package.
for (const file of ["node_modules/@motifspan/styles/dist/motifspan.css", "node_modules/@motifspan/dom/dist/motifspan-dom.iife.js"]) {
  assert.ok(existsSync(file), `${file} is published`);
}
assert.match(readFileSync("node_modules/@motifspan/dom/dist/motifspan-dom.iife.js", "utf8"), /window\.Motifspan/, "IIFE build exposes window.Motifspan");
console.log("plain-html: bundled build and no-build CDN files both work");
