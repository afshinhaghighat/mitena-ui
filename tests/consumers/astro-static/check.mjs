import { readFileSync } from "node:fs";
import assert from "node:assert/strict";

const html = readFileSync("dist/index.html", "utf8");
assert.match(html, /class="ms-button"/, "Button rendered");
assert.match(html, /<label[^>]*for="email"/, "Input is labelled");
assert.doesNotMatch(html, /<script/i, "static components must not ship JavaScript");
assert.match(html, /<link[^>]+stylesheet|<style/, "styles are included");
console.log("astro-static: rendered with zero JavaScript");
