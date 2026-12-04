import { Checkbox, Stack } from "@motifspan/react";

export default function Example() {
  return (
    <Stack gap={3}>
      <Checkbox label="Email me about new releases" defaultChecked />
      <Checkbox label="Share anonymous usage data" description="Helps us prioritise components." />
      <Checkbox label="Select all files" indeterminate />
    </Stack>
  );
}
