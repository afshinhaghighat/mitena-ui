import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync("dist/index.html", "utf8");
assert.match(html, /<astro-island/, "React island is present");
assert.match(html, /Open island dialog/, "island is server-rendered");
assert.match(html, /class="ms-card"/, "Astro component rendered");
console.log("astro-react: Astro components and a hydrated React island");
