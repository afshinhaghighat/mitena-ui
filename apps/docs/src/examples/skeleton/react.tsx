import { Skeleton, Stack } from "@motifspan/react";

export default function Example() {
  return (
    <div aria-busy="true" aria-label="Loading profile" className="ms-inline" data-gap="4">
      <Skeleton shape="circle" width={48} height={48} />
      <Stack gap={2} style={{ flex: 1 }}>
        <Skeleton width="40%" />
        <Skeleton width="70%" />
      </Stack>
    </div>
  );
}
