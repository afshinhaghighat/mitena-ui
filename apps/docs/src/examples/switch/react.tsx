import { Stack, Switch } from "@motifspan/react";

export default function Example() {
  return (
    <Stack gap={3}>
      <Switch label="Dark mode follows the system" defaultChecked />
      <Switch label="Compact tables" description="Shows more rows on small screens." />
    </Stack>
  );
}
