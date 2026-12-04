// Every package must import in plain Node (no DOM), so SSR frameworks and
// build tools can load it. React components must render to a string.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createElement as h } from "react";
import { renderToString } from "react-dom/server";

assert.equal(typeof globalThis.window, "undefined");
for (const name of ["core", "dom", "react", "alpine", "registry", "tokens"]) {
  const mod = await import(`@motifspan/${name}`);
  assert.ok(Object.keys(mod).length > 0, `@motifspan/${name} has exports`);
}
console.log("node-ssr: all packages import without a DOM");

const { Button, Card, Dialog, Tabs, DataTable, MotifspanProvider } = await import("@motifspan/react");
const html = renderToString(
  h(MotifspanProvider, { locale: "fa" },
    h(Card, null, h(Button, { intent: "primary" }, "ذخیره")),
    h(Dialog, { title: "Hi", open: false }, "Body"),
    h(Tabs, { label: "T", items: [{ value: "a", label: "A", content: "One" }] }),
    h(DataTable, { caption: "Rows", getRowId: (r) => r.id, columns: [{ key: "id", header: "ID" }], rows: [{ id: "1" }] }),
  ),
);
assert.match(html, /ms-button/);
assert.match(html, /role="tablist"/);
console.log("node-ssr: React components render on the server");

const out = execFileSync("npx", ["motifspan-registry", "validate"], { encoding: "utf8" });
assert.match(out, /0 error\(s\)/);
console.log("node-ssr: registry CLI runs from the installed package");
