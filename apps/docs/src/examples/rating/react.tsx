import { Inline, Rating, Stack } from "@mitena-ui/react";

export default function Example() {
  return (
    <Stack gap={4}>
      <Rating label="Rate your stay" name="stay" defaultValue={4} />
      <Inline gap={3} style={{ alignItems: "center" }}>
        <Rating label="Average rating" readOnly value={4.6} />
        <span>4.6 · 1,204 reviews</span>
      </Inline>
      <Inline gap={4}>
        <Rating label="Small" hideLabel readOnly value={3} size="sm" />
        <Rating label="Large" hideLabel readOnly value={5} size="lg" />
      </Inline>
    </Stack>
  );
}
