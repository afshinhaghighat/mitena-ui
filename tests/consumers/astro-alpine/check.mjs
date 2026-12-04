import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync("dist/index.html", "utf8");
assert.match(html, /x-data="msTabs\(\)"/, "Alpine markup kept");
assert.match(html, /<script/, "Alpine runtime is loaded");
const js = readdirSync("dist/_astro").filter((f) => f.endsWith(".js")).map((f) => readFileSync(`dist/_astro/${f}`, "utf8")).join("");
assert.match(js, /msTabs/, "the Motifspan Alpine plugin is bundled");
console.log("astro-alpine: plugin registered through the Alpine integration");
