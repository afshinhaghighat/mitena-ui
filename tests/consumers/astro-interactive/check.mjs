import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync("dist/index.html", "utf8");
assert.match(html, /x-data="msTabs\(/, "Tabs carry Alpine state");
assert.match(html, /x-data="msDialog\(/, "Dialog carries Alpine state");
assert.match(html, /hx-get="\/activity.html"/, "hx-* attributes pass through");
assert.match(html, /<script[^>]+type="module"/, "the client layer is loaded once as a module");
const js = readdirSync("dist/_astro").filter((f) => f.endsWith(".js")).map((f) => readFileSync(`dist/_astro/${f}`, "utf8")).join("");
assert.match(js, /msTabs/, "the Motifspan Alpine plugin is bundled");
assert.match(js, /htmx/, "HTMX is bundled");
console.log("astro-interactive: Alpine + HTMX client layer bundled with the components");
