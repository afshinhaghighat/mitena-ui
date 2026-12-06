// Every package must import in plain Node (no DOM), so SSR frameworks and
// build tools can load it. React components must render to a string.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";

assert.equal(typeof globalThis.window, "undefined");
for (const name of ["core", "dom", "react", "alpine", "registry", "tokens"]) {
  const mod = await import(`@mitena-ui/${name}`);
  assert.ok(Object.keys(mod).length > 0, `@mitena-ui/${name} has exports`);
}
console.log("node-ssr: all packages import without a DOM");

const { Button, Card, Dialog, Tabs, DataTable, MitenaProvider } = await import("@mitena-ui/react");
const html = renderToString(
  h(MitenaProvider, { locale: "fa" },
    h(Card, null, h(Button, { intent: "primary" }, "ذخیره")),
    h(Dialog, { title: "Hi", open: false }, "Body"),
    h(Tabs, { label: "T", items: [{ value: "a", label: "A", content: "One" }] }),
    h(DataTable, { caption: "Rows", getRowId: (r) => r.id, columns: [{ key: "id", header: "ID" }], rows: [{ id: "1" }] }),
  ),
);
assert.match(html, /mi-button/);
assert.match(html, /role="tablist"/);
console.log("node-ssr: React components render on the server");

const out = execFileSync("npx", ["mitena-registry", "validate"], { encoding: "utf8" });
assert.match(out, /0 error\(s\)/);
console.log("node-ssr: registry CLI runs from the installed package");
