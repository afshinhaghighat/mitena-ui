import { Columns, ScrollArea } from "@mitena-ui/react";

const runs = Array.from({ length: 14 }, (_, i) => `09:${String(i * 4).padStart(2, "0")}  deploy #${1200 + i}  ${i % 4 ? "passed" : "queued"}`);
const line = { margin: 0, padding: "6px 12px", fontFamily: "var(--mi-font-mono)", fontSize: 13 } as const;
const box = { border: "1px solid var(--mi-border)", borderRadius: 12 } as const;

export default function Example() {
  return (
    <Columns cols={3}>
      <ScrollArea label="Deploy log" maxHeight={180} style={box}>
        {runs.map((r) => <p key={r} style={line}>{r}</p>)}
      </ScrollArea>
      <ScrollArea label="Deploy log, brand scrollbar" scrollbar="brand" fade maxHeight={180} style={box}>
        {runs.map((r) => <p key={r} style={line}>{r}</p>)}
      </ScrollArea>
      <ScrollArea label="Tags" axis="x" scrollbar="hidden" style={{ ...box, padding: 12 }}>
        <div style={{ display: "flex", gap: 8, width: "max-content" }}>
          {["design", "tokens", "react", "astro", "vue", "angular", "html", "a11y", "rtl", "themes"].map((t) => <span key={t} className="mi-badge">{t}</span>)}
        </div>
      </ScrollArea>
    </Columns>
  );
}
