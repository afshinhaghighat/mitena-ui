import { MegaMenu } from "@mitena-ui/react";

const icons = {
  grid: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>,
  layers: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 13 9 5 9-5"/></svg>,
  palette: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.5-.8 1.5-1.6 0-1.3-1-1.6-1-2.9 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/></svg>,
  code: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg>,
};

const items = [
  { label: "Product", groups: [{ title: "Build", links: [{ label: "Components", href: "#components", description: "62 accessible components", icon: icons.grid }, { label: "Blocks", href: "#blocks", description: "Page sections ready to paste", icon: icons.layers }] }, { title: "Customize", links: [{ label: "Theme editor", href: "#theme", description: "Brands, dark mode and tokens", icon: icons.palette }, { label: "Adapters", href: "#adapters", description: "React, Astro, Vue, Angular, HTML", icon: icons.code }] }], featured: { title: "New: Figma kit", text: "Tokens and components that match the code.", href: "#figma" } },
  { label: "Resources", groups: [{ title: "Learn", links: [{ label: "Getting started", href: "#start" }, { label: "Accessibility", href: "#a11y" }, { label: "Theming guide", href: "#theming" }] }, { title: "Community", links: [{ label: "GitHub", href: "#github" }, { label: "Changelog", href: "#changelog" }] }] },
  { label: "Pricing", href: "#pricing" },
];

export default function Example() {
  return (
    <div style={{ minHeight: 360 }}>
      <MegaMenu items={items} label="Main" />
    </div>
  );
}
