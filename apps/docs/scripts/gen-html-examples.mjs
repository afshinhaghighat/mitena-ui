// Generates plain-HTML examples for static components by server-rendering the
// React examples, so the HTML tab always matches the React output exactly.
// Interactive components (dialog, drawer, menu, tabs, header, footer) keep
// their hand-written html.html, which shows the data-mi-* controller markup.
import { createServer } from "vite";
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const handWritten = new Set(["dialog", "drawer", "menu", "tabs", "header", "footer", "carousel", "collapse", "calendar", "datepicker", "splitter", "scrollspy", "mega-menu", "file-input", "range-slider", "color-picker", "number-input", "strong-password", "character-count", "pin-input", "repeater", "search-box", "combobox", "advanced-select", "time-picker", "context-menu", "popover", "chart", "map", "sortable-list", "rich-text-editor", "confetti", "blur-text", "circular-text", "dynamic-text", "focus-text", "glitch-text", "gradient-text", "shimmer-text", "split-text", "typewriter", "wavy-text"]);
const skip = new Set(["alert-dialog", "toast"]); // React-only behavior, no HTML adapter

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const server = await createServer({
  root,
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error",
  // Share Node's React instance with the examples.
  ssr: { external: ["react", "react-dom", "react/jsx-runtime"] },
});

const VOID = new Set(["input", "br", "img", "hr", "meta", "link", "source", "col"]);

/** Tiny formatter: one block element per line, short elements stay inline. */
function pretty(html) {
  // Readable ids instead of React's generated ones (_R_1_, «r0», :r0:).
  let n = 0;
  const ids = new Map();
  html = html.replace(/_R_[0-9a-zA-Z]+_|«r[0-9a-z]+»|:r[0-9a-z]+:/g, (m) => {
    if (!ids.has(m)) ids.set(m, `mi-${++n}`);
    return ids.get(m);
  });
  // Parse into a tree.
  const root = { children: [] };
  const stack = [root];
  const re = /<\/([a-z0-9]+)>|<([a-z0-9]+)([^>]*?)(\/?)>|([^<]+)/gi;
  for (const m of html.matchAll(re)) {
    const top = stack[stack.length - 1];
    if (m[1]) stack.pop();
    else if (m[2]) {
      const node = { tag: m[2], attrs: m[3], children: [] };
      top.children.push(node);
      if (!m[4] && !VOID.has(m[2].toLowerCase())) stack.push(node);
    } else top.children.push(m[5]);
  }
  const inline = (node) => (typeof node === "string" ? node : `<${node.tag}${node.attrs}>${VOID.has(node.tag) ? "" : node.children.map(inline).join("") + `</${node.tag}>`}`);
  const out = [];
  const walk = (node, depth) => {
    const pad = "  ".repeat(depth);
    if (typeof node === "string") {
      if (node.trim()) out.push(pad + node.trim());
      return;
    }
    const flat = inline(node);
    const hasBlockChild = node.children.some((c) => typeof c !== "string" && c.children.some((g) => typeof g !== "string"));
    if (VOID.has(node.tag) || (flat.length <= 110 && !hasBlockChild)) {
      out.push(pad + flat);
      return;
    }
    out.push(`${pad}<${node.tag}${node.attrs}>`);
    node.children.forEach((c) => walk(c, depth + 1));
    out.push(`${pad}</${node.tag}>`);
  };
  root.children.forEach((c) => walk(c, 0));
  return out.join("\n") + "\n";
}

const dir = `${root}src/examples`;
let count = 0;
for (const slug of readdirSync(dir)) {
  if (handWritten.has(slug) || skip.has(slug) || !existsSync(`${dir}/${slug}/react.tsx`)) continue;
  const mod = await server.ssrLoadModule(`/src/examples/${slug}/react.tsx`);
  const html = renderToStaticMarkup(createElement(mod.default));
  writeFileSync(`${dir}/${slug}/html.html`, `<!-- Generated from react.tsx by scripts/gen-html-examples.mjs. Styles: @mitena-ui/styles -->\n${pretty(html)}`);
  count++;
}
await server.close();
console.log(`wrote ${count} HTML examples`);
