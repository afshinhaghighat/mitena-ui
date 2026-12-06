import { Combobox, Field } from "@mitena-ui/react";
import { useState } from "react";

const topics = [
  { value: "a11y", label: "Accessibility" },
  { value: "design-systems", label: "Design systems" },
  { value: "i18n", label: "Internationalization" },
  { value: "performance", label: "Performance" },
  { value: "rtl", label: "Right-to-left layouts" },
  { value: "testing", label: "Testing" },
  { value: "theming", label: "Theming" },
  { value: "tokens", label: "Design tokens" },
];

const frameworks = [
  { value: "react", label: "React" },
  { value: "astro", label: "Astro" },
  { value: "vue", label: "Vue" },
  { value: "angular", label: "Angular" },
  { value: "svelte", label: "Svelte" },
  { value: "solid", label: "SolidJS" },
  { value: "qwik", label: "Qwik" },
  { value: "htmx", label: "htmx" },
  { value: "alpine", label: "Alpine.js" },
];

export default function Example() {
  const [picked, setPicked] = useState(["a11y", "rtl"]);
  return (
    <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", alignItems: "start", minHeight: 340 }}>
      <Field label="Topics" hint={`${picked.length} selected`}>
        <Combobox multiple options={topics} value={picked} onValueChange={setPicked} placeholder="Add topics" name="topics" />
      </Field>
      <Field label="Stack">
        <Combobox multiple options={frameworks} defaultValue={["astro", "htmx"]} placeholder="Add frameworks" />
      </Field>
    </div>
  );
}
