import { Field, Textarea } from "@mitena-ui/react";

export default function Example() {
  return (
    <Field label="Release notes" hint="Markdown is supported" optional>
      <Textarea rows={4} defaultValue="Adds the pomegranate brand and RTL-aware tabs." />
    </Field>
  );
}
