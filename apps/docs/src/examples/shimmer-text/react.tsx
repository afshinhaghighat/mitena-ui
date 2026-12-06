import { ShimmerText } from "@mitena-ui/motion/react";
import { Card } from "@mitena-ui/react";

export default function Example() {
  return (
    <Card style={{ maxWidth: 420, display: "grid", gap: 10 }}>
      <div role="status" style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span className="mi-spinner" aria-hidden="true" />
        <ShimmerText style={{ fontWeight: 600 }}>Building your monthly report…</ShimmerText>
      </div>
      <ShimmerText className="mi-text-muted" style={{ fontSize: 14 }}>Syncing 128 files from the design kit</ShimmerText>
    </Card>
  );
}
