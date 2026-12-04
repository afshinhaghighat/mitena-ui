/** UI blocks: copy-paste sections built with Tailwind CSS v4 utilities and Motifspan components. */
const raw = import.meta.glob<string>("../blocks/*.html", { query: "?raw", import: "default", eager: true });

export interface Block {
  id: string;
  title: string;
  description: string;
  category: "Marketing" | "Application" | "Ecommerce";
  /** Uses @motifspan/dom for behavior (dialogs, tabs, menus). */
  interactive?: boolean;
  components: string[];
}

const meta: Block[] = [
  { id: "hero-split", category: "Marketing", title: "Split hero with product card", description: "Navigation, announcement pill, headline, two calls to action, key numbers and a chart card.", components: ["button", "badge", "card"] },
  { id: "feature-grid", category: "Marketing", title: "Feature grid", description: "Six features with icons in a responsive three-column grid.", components: [] },
  { id: "pricing", category: "Marketing", title: "Three-tier pricing", description: "Pricing cards with a highlighted plan, feature lists and full-width actions.", components: ["button", "badge"] },
  { id: "testimonials", category: "Marketing", title: "Testimonial bento", description: "A featured quote on the brand color next to smaller cards, with avatars and a star rating.", components: ["avatar"] },
  { id: "cta-newsletter", category: "Marketing", title: "Newsletter call to action", description: "A brand-colored banner with an accessible email form.", components: ["input", "button"] },
  { id: "faq", category: "Marketing", title: "FAQ with accordion", description: "Native details elements that open one at a time, with no JavaScript.", components: ["accordion"] },
  { id: "footer-columns", category: "Marketing", title: "Footer with link columns", description: "Brand, language switch, three link groups and a legal line.", components: ["segmented-control", "badge"] },
  { id: "stats-cards", category: "Application", title: "Stats overview", description: "KPI cards with trends, a sparkline, a progress goal and a period switch.", components: ["stat", "card", "progress", "segmented-control"] },
  { id: "table-page", category: "Application", title: "Table page", description: "Breadcrumb, page header with actions, filters, a sortable table and pagination.", components: ["breadcrumb", "button", "input", "select", "data-table", "badge", "avatar", "pagination"] },
  { id: "settings-form", category: "Application", title: "Settings form", description: "Two-column settings sections with validation, a select and notification switches.", components: ["field", "input", "select", "switch", "avatar", "button"] },
  { id: "sign-in", category: "Application", title: "Split sign-in", description: "Single sign-on, email and password fields and a brand panel with a quote.", components: ["field", "input", "checkbox", "button"] },
  { id: "confirm-dialog", category: "Application", title: "Destructive confirmation", description: "A danger zone card that opens a focus-trapped dialog to confirm.", interactive: true, components: ["dialog", "button", "field", "callout"] },
  { id: "product-grid", category: "Ecommerce", title: "Product grid", description: "Four product cards with badges, hover zoom and sale prices.", components: ["badge"] },
  { id: "cart-summary", category: "Ecommerce", title: "Basket and order summary", description: "Line items with quantity selects next to a sticky order summary.", components: ["select", "badge", "button"] },
];

export const blocks = meta.map((b) => {
  const html = raw[`../blocks/${b.id}.html`];
  if (!html) throw new Error(`Missing block markup for ${b.id}`);
  return { ...b, html: html.trim() };
});

export const BLOCK_CATEGORIES = ["Marketing", "Application", "Ecommerce"] as const;
