import type { APIRoute } from "astro";
import { blocks } from "../lib/blocks.ts";
import { releases, textOf } from "../lib/changelog.ts";
import { components, nav, slugOf, url } from "../lib/site.ts";

/**
 * The site search index. Every entry has a page type (the filter chips in the
 * search dialog), a breadcrumb and a one-line description, like Preline's search.
 */
export type SearchType = "docs" | "components" | "blocks" | "templates";
export interface SearchEntry {
  type: SearchType;
  title: string;
  url: string;
  crumb: string[];
  description: string;
  /** Extra words that should match but are not shown. */
  keywords: string;
  badge?: string;
}

const docs: Record<string, { description: string; keywords: string }> = {
  "/": { description: "What Mitena UI is: accessible components, UI blocks, templates and a Figma kit on layered design tokens.", keywords: "introduction overview home tailwind plus alternative" },
  "/getting-started/": { description: "Install the package for your stack, load one stylesheet and render your first component.", keywords: "install packages css tokens first component setup npm pnpm" },
  "/guides/react/": { description: "Typed React components that work controlled or uncontrolled, with server rendering.", keywords: "react vite next hooks ssr use client" },
  "/guides/astro/": { description: "Native Astro components: zero JavaScript for static ones, Alpine.js and HTMX for interactive ones.", keywords: "astro islands static alpine htmx x-data hx-get hydration" },
  "/guides/vue/": { description: "Vue 3 components for forms, navigation and overlays, with v-model, slots and SSR.", keywords: "vue v-model nuxt slots" },
  "/guides/angular/": { description: "Standalone, signal-based Angular components that work with ngModel and reactive forms.", keywords: "angular signals ngmodel reactive forms standalone" },
  "/guides/html/": { description: "Plain HTML with CSS classes, data attributes and tiny DOM controllers. No build step needed.", keywords: "plain html css data attributes dom init script tag cdn" },
  "/tailwind/": { description: "One-line Tailwind CSS v4 setup with theme utilities and variants such as mi-dark: and mi-rtl:.", keywords: "tailwind v4 utilities variants theme layer components" },
  "/blocks/": { description: "Copy-paste UI blocks for marketing, application and ecommerce pages.", keywords: "blocks sections gallery copy paste" },
  "/theming/": { description: "Layered design tokens, every semantic role in light and dark, and versioned brand overrides.", keywords: "tokens css variables brand dark mode light override layers contrast" },
  "/design-tokens/": { description: "Theme every detail: system roles and component tokens, a live playground with presets and a Figma importer.", keywords: "design tokens component tokens system roles figma tokens studio import export playground density padding radius tailwind base" },
  "/theme-editor/": { description: "Design a theme in the browser, check contrast and export CSS or JSON.", keywords: "theme editor preview export css json brand colors fonts radius" },
  "/accessibility/": { description: "Keyboard models, focus management, RTL support and the contrast gate.", keywords: "wcag a11y keyboard focus screen reader contrast rtl axe" },
  "/figma/": { description: "Map Figma components to code through the registry, the Figma MCP server and Code Connect.", keywords: "figma kit mcp code connect registry resolve variables design handoff" },
  "/extend/": { description: "Add your own components in a separate package with its own registry and releases.", keywords: "extend fork add-on extension registry override acme" },
  "/extend/order-summary/": { description: "A fork-owned component built from public Mitena UI exports, shown in the docs.", keywords: "order summary acme extension example commerce checkout" },
  "/contributing/": { description: "Set up the monorepo, run the tests and open a pull request.", keywords: "contributing setup tests pull request monorepo" },
  "/changelog/": { description: "Every release, newest first: new components, fixes and breaking changes.", keywords: "changelog release notes what's new history versions" },
  "/releases/": { description: "How versions are numbered, what counts as breaking and how releases are published.", keywords: "releases versioning changesets semver compatibility" },
};

const templates: Record<string, { description: string; keywords: string }> = {
  "/apps/dashboard/": { description: "Saffron Row: a React operations dashboard with sortable tables, filters, settings and three languages.", keywords: "dashboard admin react template tables charts settings persian german" },
  "/apps/storefront/": { description: "Anar Studio: an Astro storefront in English and right-to-left Persian with nearly zero JavaScript.", keywords: "storefront shop ecommerce astro template rtl persian" },
  "/apps/reference/vue/": { description: "A team settings screen built natively with the Vue adapter.", keywords: "vue reference settings team template" },
  "/apps/reference/angular/": { description: "The same team settings screen built natively with the Angular adapter.", keywords: "angular reference settings team template" },
  "/storybook/": { description: "Every React component in Storybook, with controls for each variant.", keywords: "storybook react stories controls" },
};

export function buildIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];
  const demos: SearchEntry[] = [];
  const notes: SearchEntry[] = [];
  for (const group of nav) {
    for (const item of group.items) {
      const external = "external" in item && item.external;
      const info = (external ? templates : docs)[item.href];
      (external ? demos : entries).push({
        type: external ? "templates" : "docs",
        title: item.label,
        url: url(item.href),
        crumb: external ? ["Templates", item.href.includes("storybook") ? "Storybook" : item.label.match(/\((.+)\)/)?.[1] ?? "Demo"] : ["Docs", group.title],
        description: info?.description ?? "",
        keywords: `${group.title} ${info?.keywords ?? ""}`,
      });
    }
  }
  entries.push({ type: "docs", title: "All components", url: url("/components/"), crumb: ["Docs", "Catalog"], description: `${components.length} components grouped by category, with the frameworks each one supports.`, keywords: "components catalog index list" });
  for (const r of releases) {
    const first = r.sections[0]?.items[0];
    notes.push({
      type: "docs",
      title: `Mitena UI ${r.version}`,
      url: url(`/changelog/#${r.id}`),
      crumb: ["Docs", "Changelog"],
      description: first ? textOf(first).slice(0, 160) : `Release notes for ${r.version}.`,
      keywords: `release notes changelog v${r.version} ${r.date ?? ""} ${r.sections.flatMap((s) => s.items.map(textOf)).join(" ")}`,
    });
  }
  for (const c of components) {
    entries.push({
      type: "components",
      title: c.name,
      url: url(`/components/${slugOf(c)}/`),
      crumb: ["Components", c.category],
      description: c.description,
      keywords: `${c.id} ${(c.figma?.behaviorNotes ?? []).join(" ")}`,
      badge: c.status === "stable" ? undefined : String(c.status).charAt(0).toUpperCase() + String(c.status).slice(1),
    });
  }
  for (const b of blocks) {
    entries.push({
      type: "blocks",
      title: b.title,
      url: url(`/blocks/#${b.id}`),
      crumb: ["Blocks", b.category],
      description: b.description,
      keywords: `${b.id} ${b.components.join(" ")} tailwind block section`,
    });
  }
  // Default order in the dialog: guides, components, blocks, templates, then release notes.
  return [...entries, ...demos, ...notes];
}

export const GET: APIRoute = () => new Response(JSON.stringify(buildIndex()), { headers: { "Content-Type": "application/json" } });
