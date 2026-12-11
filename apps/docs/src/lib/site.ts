import { registry, type ComponentEntry } from "@mitena-ui/registry";

export const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");
/** Prefixes an internal path with the deploy base. */
export const url = (path: string) => `${BASE}${path.startsWith("/") ? path : `/${path}`}`;

export const REPO = "https://github.com/afshinhaghighat/mitena-ui";

export const FRAMEWORKS = [
  { id: "react", label: "React" },
  { id: "astro", label: "Astro" },
  { id: "html", label: "HTML" },
  { id: "vue", label: "Vue" },
  { id: "angular", label: "Angular" },
] as const;
export type FrameworkId = (typeof FRAMEWORKS)[number]["id"];

export const components: ComponentEntry[] = [...registry.components].sort((a, b) => a.name.localeCompare(b.name));
export const slugOf = (entry: ComponentEntry) => entry.id.split("/")[1]!;

export const CATEGORIES = ["Actions and forms", "Overlays", "Navigation", "Feedback and display", "Content and media", "Data and rich interactions", "Integrations", "Text effects", "Foundations and layout"];

export function byCategory() {
  return CATEGORIES.map((c) => ({ category: c, items: components.filter((e) => e.category === c) })).filter((g) => g.items.length);
}

/** The framework a component page opens with: React when available, else the first supported adapter. */
export function defaultFramework(entry: ComponentEntry): FrameworkId {
  const order: FrameworkId[] = ["react", "astro", "html"];
  return order.find((f) => entry.adapters[f]?.status === "supported" || entry.adapters[f]?.status === "experimental") ?? "html";
}

export const nav = [
  {
    title: "Start",
    items: [
      { label: "Introduction", href: "/" },
      { label: "Getting started", href: "/getting-started/" },
      { label: "React", href: "/guides/react/" },
      { label: "Astro", href: "/guides/astro/" },
      { label: "Vue", href: "/guides/vue/" },
      { label: "Angular", href: "/guides/angular/" },
      { label: "Plain HTML", href: "/guides/html/" },
      { label: "Tailwind CSS", href: "/tailwind/" },
      { label: "UI blocks", href: "/blocks/" },
    ],
  },
  {
    title: "Foundations",
    items: [
      { label: "Design tokens", href: "/design-tokens/", badge: "New" },
      { label: "Theming and tokens", href: "/theming/" },
      { label: "Theme editor", href: "/theme-editor/" },
      { label: "Accessibility", href: "/accessibility/" },
    ],
  },
  {
    title: "Design to code",
    items: [
      { label: "Figma kit and MCP", href: "/figma/" },
      { label: "Extend and fork", href: "/extend/" },
      { label: "Example: Order Summary", href: "/extend/order-summary/" },
    ],
  },
  {
    title: "Demos",
    items: [
      { label: "Dashboard (React)", href: "/apps/dashboard/", external: true },
      { label: "Storefront (Astro)", href: "/apps/storefront/", external: true },
      { label: "Team settings (Vue)", href: "/apps/reference/vue/", external: true },
      { label: "Team settings (Angular)", href: "/apps/reference/angular/", external: true },
      { label: "Storybook", href: "/storybook/", external: true },
    ],
  },
  {
    title: "Project",
    items: [
      { label: "Contributing", href: "/contributing/" },
      { label: "Changelog", href: "/changelog/" },
      { label: "Releases and versions", href: "/releases/" },
    ],
  },
];
