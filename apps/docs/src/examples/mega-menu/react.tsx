import { MegaMenu } from "@mitena-ui/react";
import { Code, Layers, LayoutGrid, Palette } from "lucide-react";

const icons = {
  grid: <LayoutGrid />,
  layers: <Layers />,
  palette: <Palette />,
  code: <Code />,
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
