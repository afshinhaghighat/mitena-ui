import { CharacterCount, Field, Stack } from "@mitena-ui/react";

export default function Example() {
  return (
    <Stack gap={6} style={{ maxWidth: 460 }}>
      <Field label="Bio" hint="Shown on your public profile.">
        <CharacterCount max={100} defaultValue="Product designer in Berlin. I build design systems and accessible interfaces." rows={3} />
      </Field>
      <Field label="Meta description">
        <CharacterCount singleLine max={60} warn={10} defaultValue="Accessible components for React, Astro, Vue and plain HTML" />
      </Field>
    </Stack>
  );
}
