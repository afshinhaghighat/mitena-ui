import { Button, Divider, Inline, Stack } from "@mitena-ui/react";

export default function Example() {
  return (
    <Stack gap={4} style={{ maxWidth: 520 }}>
      <Button intent="secondary">Continue with GitHub</Button>
      <Divider label="or" />
      <Button>Continue with email</Button>
      <Divider label="Advanced" labelPosition="start" variant="dashed" />
      <Inline gap={2} style={{ alignItems: "stretch" }}>
        <span>Bold</span>
        <span>Italic</span>
        <Divider orientation="vertical" />
        <span>Link</span>
        <span>Quote</span>
      </Inline>
      <Divider />
    </Stack>
  );
}
