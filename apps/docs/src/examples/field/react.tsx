import { Field, Input, Stack } from "@mitena-ui/react";

export default function Example() {
  return (
    <Stack gap={4} style={{ maxWidth: 380 }}>
      <Field label="Display name" hint="Shown on your public profile" required>
        <Input defaultValue="Leila" />
      </Field>
      <Field label="Website" error="Enter a full URL, starting with https://">
        <Input defaultValue="leila.example" />
      </Field>
      <Field label="Company" optional>
        <Input />
      </Field>
    </Stack>
  );
}
