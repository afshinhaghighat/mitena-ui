import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createSSRApp, h } from "vue";
import { renderToString } from "vue/server-renderer";
import { Button, Dialog, Field, Input, ThemeScope } from "@motifspan/vue";

const assets = readdirSync("dist/assets");
const css = assets.filter((f) => f.endsWith(".css")).map((f) => readFileSync(`dist/assets/${f}`, "utf8")).join("");
const js = assets.filter((f) => f.endsWith(".js")).map((f) => readFileSync(`dist/assets/${f}`, "utf8")).join("");
assert.match(css, /\.ms-button/, "Motifspan styles are bundled");
assert.match(css, /--ms-surface/, "tokens are bundled");
assert.ok(js.includes("ms-dialog") && js.includes("ms-tabs"), "Vue components are bundled");

// The package also renders on the server without a DOM.
const app = createSSRApp({
  render: () =>
    h(ThemeScope, { theme: "dark", dir: "rtl", locale: "fa" }, () => [
      h(Field, { label: "ایمیل", error: "نامعتبر" }, () => h(Input, { modelValue: "" })),
      h(Dialog, { title: "دعوت" }, { trigger: ({ open }) => h(Button, { onClick: open }, () => "دعوت") }),
    ]),
});
const html = await renderToString(app);
assert.match(html, /data-ms-theme="dark"/, "ThemeScope renders its scope");
assert.match(html, /dir="rtl"/, "direction is applied");
assert.match(html, /aria-invalid="true"/, "Field wires the error to the control");
assert.match(html, /<dialog[^>]*class="ms-dialog"/, "Dialog renders the native element");
console.log("vue-vite: bundle contains styles and components, and SSR renders the same markup");
