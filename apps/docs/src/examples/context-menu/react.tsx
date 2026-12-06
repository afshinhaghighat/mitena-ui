import { ContextMenu, type ContextMenuEntry } from "@mitena-ui/react";
import { Copy, ExternalLink, FileImage, Link, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";

export default function Example() {
  const [last, setLast] = useState<string | null>(null);
  const [grid, setGrid] = useState(true);
  const items: ContextMenuEntry[] = [
    { label: "Open", value: "open", icon: <ExternalLink size={16} />, onSelect: () => setLast("Open") },
    { label: "Rename", value: "rename", icon: <Pencil size={16} />, shortcut: "F2", onSelect: () => setLast("Rename") },
    { label: "Duplicate", value: "duplicate", icon: <Copy size={16} />, shortcut: "Ctrl D", onSelect: () => setLast("Duplicate") },
    { label: "Copy link", value: "link", icon: <Link size={16} />, onSelect: () => setLast("Copy link") },
    { type: "separator" },
    { type: "label", label: "View" },
    { type: "checkbox", label: "Show grid", checked: grid, onCheckedChange: setGrid },
    { type: "separator" },
    { label: "Move to trash", value: "trash", icon: <Trash2 size={16} />, shortcut: "Del", intent: "danger", onSelect: () => setLast("Move to trash") },
  ];
  return (
    <ContextMenu label="File actions" items={items} aria-describedby="ctx-hint" style={{ borderRadius: 16 }}>
      <div style={{ display: "grid", placeItems: "center", gap: 8, minHeight: 220, padding: 24, border: "1.5px dashed var(--mi-border-strong)", borderRadius: 16, background: grid ? "var(--mi-surface-raised) radial-gradient(var(--mi-border) 1px, transparent 1px) 0 0 / 16px 16px" : "var(--mi-surface-raised)", textAlign: "center" }}>
        <FileImage size={36} strokeWidth={1.5} color="var(--mi-action)" aria-hidden="true" />
        <strong>hero-banner.png</strong>
        <span id="ctx-hint" className="mi-text-muted" style={{ fontSize: 13 }}>Right-click, long-press, or focus and press Shift+F10</span>
        {last && <span style={{ fontSize: 13 }} aria-live="polite">Last action: {last}</span>}
      </div>
    </ContextMenu>
  );
}
