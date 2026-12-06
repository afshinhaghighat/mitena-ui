import { Avatar, Combobox, Field } from "@mitena-ui/react";
import { useState } from "react";

const people = [
  { value: "ada", label: "Ada Lovelace", description: "Engineering", media: <Avatar name="Ada Lovelace" size="sm" /> },
  { value: "grace", label: "Grace Hopper", description: "Platform", media: <Avatar name="Grace Hopper" size="sm" /> },
  { value: "alan", label: "Alan Turing", description: "Research", media: <Avatar name="Alan Turing" size="sm" /> },
  { value: "katherine", label: "Katherine Johnson", description: "Data", media: <Avatar name="Katherine Johnson" size="sm" /> },
  { value: "linus", label: "Linus Torvalds", description: "Infrastructure", media: <Avatar name="Linus Torvalds" size="sm" /> },
  { value: "margaret", label: "Margaret Hamilton", description: "Flight software", media: <Avatar name="Margaret Hamilton" size="sm" /> },
  { value: "tim", label: "Tim Berners-Lee", description: "Web", media: <Avatar name="Tim Berners-Lee" size="sm" /> },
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
  const [assignee, setAssignee] = useState("grace");
  return (
    <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", alignItems: "start", minHeight: 320 }}>
      <Field label="Assignee" hint={assignee ? `Value: ${assignee}` : "Nobody assigned"}>
        <Combobox options={people} value={assignee} onValueChange={setAssignee} placeholder="Search people" name="assignee" />
      </Field>
      <Field label="Framework">
        <Combobox options={frameworks} placeholder="Pick a framework" />
      </Field>
    </div>
  );
}
