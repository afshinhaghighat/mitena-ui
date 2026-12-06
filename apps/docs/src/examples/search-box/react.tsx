import { SearchBox, Stack } from "@mitena-ui/react";
import { useState } from "react";

const items = ["Accordion", "Avatar", "Badge", "Button", "Calendar", "Card", "Carousel", "Combobox", "Dialog", "Drawer", "File input", "Menu", "Tabs", "Toast"];

export default function Example() {
  const [query, setQuery] = useState("");
  const hits = items.filter((i) => i.toLowerCase().includes(query.toLowerCase()));
  return (
    <Stack gap={6} style={{ maxWidth: 460 }}>
      <SearchBox size="lg" shortcut="mod+k" aria-label="Search the docs" placeholder="Search the docs" />
      <div role="search">
        <SearchBox shortcut="/" aria-label="Filter components" placeholder="Filter components" value={query} onValueChange={setQuery} />
      </div>
      <p className="mi-text-muted" style={{ margin: 0, fontSize: 13 }} aria-live="polite">{hits.length} of {items.length}: {hits.slice(0, 6).join(", ")}{hits.length > 6 ? "…" : ""}</p>
    </Stack>
  );
}
