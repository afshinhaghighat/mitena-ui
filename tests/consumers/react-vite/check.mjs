import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";

const assets = readdirSync("dist/assets");
const css = assets.filter((f) => f.endsWith(".css")).map((f) => readFileSync(`dist/assets/${f}`, "utf8")).join("");
const js = assets.filter((f) => f.endsWith(".js")).map((f) => readFileSync(`dist/assets/${f}`, "utf8")).join("");
assert.match(css, /\.ms-button/, "Motifspan styles are bundled");
assert.match(css, /--ms-surface/, "tokens are bundled");
assert.ok(js.length > 0 && js.includes("ms-dialog"), "components are bundled");
console.log("react-vite: bundle contains styles, tokens and components");
