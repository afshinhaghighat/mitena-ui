import { Progress, Stack } from "@motifspan/react";

export default function Example() {
  return (
    <Stack gap={4} style={{ maxWidth: 420 }}>
      <Progress value={64} label="Upload" valueText="64%" />
      <Progress value={3} max={5} label="Onboarding" valueText="Step 3 of 5" />
    </Stack>
  );
}
