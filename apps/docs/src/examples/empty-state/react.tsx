import { Button, EmptyState } from "@motifspan/react";

export default function Example() {
  return (
    <EmptyState
      title="No orders yet"
      description="When customers check out, their orders show up here."
      action={<Button>Share your shop</Button>}
    />
  );
}
