import type { APIRoute } from "astro";
import { components, nav, slugOf, url } from "../lib/site.ts";

const blurbs: Record<string, string> = {
  "/getting-started/": "install packages css tokens first component setup",
  "/guides/react/": "react vite next components hooks ssr",
  "/guides/astro/": "astro components islands zero js static",
  "/guides/alpine/": "alpine x-data plugin dialog tabs menu",
  "/guides/html/": "plain html css data attributes dom init",
  "/theming/": "tokens css variables brand dark mode light override layers contrast tailwind",
  "/theme-editor/": "theme editor preview export css json brand colors fonts radius",
  "/accessibility/": "wcag a11y keyboard focus screen reader contrast rtl",
  "/figma/": "figma kit mcp code connect registry resolve variables design handoff",
  "/extend/": "extend fork add-on extension registry override order summary acme",
  "/extend/order-summary/": "order summary acme extension example commerce checkout",
  "/contributing/": "contributing setup tests pull request monorepo",
  "/releases/": "releases versioning changesets semver changelog compatibility",
};

export const GET: APIRoute = () => {
  const guides = nav
    .flatMap((group) => group.items.filter((item) => !("external" in item && item.external)).map((item) => ({ group: group.title, ...item })))
    .map((item) => ({ title: item.label, url: url(item.href), section: "Guide", text: `${item.group} ${blurbs[item.href] ?? ""}`.toLowerCase() }));
  const entries = components.map((c) => ({
    title: c.name,
    url: url(`/components/${slugOf(c)}/`),
    section: c.category,
    text: `${c.id} ${c.description} ${(c.figma?.behaviorNotes ?? []).join(" ")}`.toLowerCase(),
  }));
  return new Response(JSON.stringify([...guides, ...entries]), { headers: { "Content-Type": "application/json" } });
};
