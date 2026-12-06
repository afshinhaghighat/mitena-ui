import { Columns, ScrollArea, Scrollspy } from "@mitena-ui/react";
import { useState } from "react";

const sections = [
  {
    id: "spy-overview",
    label: "Overview",
    text: "Mitena UI is a design system with tokens, CSS and adapters."
  },
  {
    id: "spy-install",
    label: "Install",
    text: "Add the styles package, then the adapter for your framework."
  },
  {
    id: "spy-theme",
    label: "Theme",
    text: "Brands and dark mode are scopes you set with data attributes."
  },
  {
    id: "spy-deploy",
    label: "Deploy",
    text: "Ship the CSS with your app; no runtime is required."
  }
];

export default function Example() {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  return (
    <Columns split="1-3" nowrap>
      <Scrollspy items={sections} title="On this page" root={root} offset={40} />
      <ScrollArea ref={setRoot} label="Article" maxHeight={260} style={{ border: "1px solid var(--mi-border)", borderRadius: 12, padding: "0 20px" }}>
        {sections.map((s) => (
          <section key={s.id} id={s.id} style={{ minHeight: 200, paddingBlock: 16 }}>
            <h3 style={{ margin: "0 0 8px" }}>{s.label}</h3>
            <p>{s.text}</p>
            <p className="mi-text-muted">Scroll this panel and watch the navigation follow along. Each section is tall enough to read on its own.</p>
          </section>
        ))}
      </ScrollArea>
    </Columns>
  );
}
