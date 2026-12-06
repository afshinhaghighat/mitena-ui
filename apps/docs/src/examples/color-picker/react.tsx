import { ColorPicker, Field } from "@mitena-ui/react";
import { useState } from "react";

const swatches = [
  { value: "#155dfc", label: "Azure" },
  { value: "#0f766e", label: "Jade" },
  { value: "#c2410c", label: "Ember" },
  { value: "#be123c", label: "Pomegranate" },
  { value: "#7c3aed", label: "Violet" },
  { value: "#ca8a04", label: "Saffron" },
  { value: "#0f172a", label: "Ink" },
];

export default function Example() {
  const [color, setColor] = useState("#155dfc");
  return (
    <div style={{ display: "grid", gap: 24, gridTemplateColumns: "minmax(0, 280px) 1fr", alignItems: "start" }}>
      <Field label="Brand color">
        <ColorPicker label="Brand color" name="brand" value={color} onValueChange={setColor} swatches={swatches} />
      </Field>
      <div style={{ borderRadius: 16, padding: 20, background: color, color: "white", minHeight: 120, display: "grid", alignContent: "end", boxShadow: "inset 0 0 0 1px rgb(0 0 0 / 0.08)" }}>
        <strong style={{ fontSize: 18 }}>Preview</strong>
        <span style={{ opacity: 0.85, fontFamily: "var(--mi-font-mono)" }}>{color}</span>
      </div>
    </div>
  );
}
