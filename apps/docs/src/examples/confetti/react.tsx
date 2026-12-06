import { ConfettiButton } from "@mitena-ui/integrations/react";
import { Card } from "@mitena-ui/react";
import { PartyPopper } from "lucide-react";
import { useState } from "react";

export default function Example() {
  const [status, setStatus] = useState("");
  return (
    <Card style={{ maxWidth: 420, display: "grid", gap: 12, justifyItems: "start" }}>
      <PartyPopper size={28} aria-hidden="true" style={{ color: "var(--mi-action)" }} />
      <h2 style={{ margin: 0, fontSize: 18 }}>Version 2.4 is ready</h2>
      <p className="mi-text-muted" style={{ margin: 0 }}>All 128 checks passed. Publishing takes about a minute.</p>
      <ConfettiButton onCelebrate={(animated) => setStatus(animated ? "Published. Nice work!" : "Published. Nice work! (Animation skipped: reduced motion is on.)")}>
        Publish release
      </ConfettiButton>
      <p role="status" style={{ margin: 0, fontSize: 13 }}>{status}</p>
    </Card>
  );
}
