import { Button, Inline, Stack, Stepper } from "@mitena-ui/react";
import { useState } from "react";

const steps = [
  { label: "Account", description: "Name and email" },
  { label: "Workspace", description: "Team and URL" },
  { label: "Billing", description: "Plan and card" },
  { label: "Invite", description: "Add teammates" },
];

export default function Example() {
  const [current, setCurrent] = useState(2);
  return (
    <Stack gap={8}>
      <Stepper steps={steps} current={current} onStepClick={setCurrent} label="Workspace setup" />
      <Inline gap={2}>
        <Button intent="secondary" onClick={() => setCurrent(Math.max(0, current - 1))} disabled={current === 0}>Back</Button>
        <Button onClick={() => setCurrent(Math.min(steps.length, current + 1))} disabled={current === steps.length}>Continue</Button>
      </Inline>
      <Stepper orientation="vertical" size="sm" current={1} label="Order status" steps={[{ label: "Order placed", description: "Dec 3, 10:12" }, { label: "Payment failed", description: "Card declined, update it to continue", error: true }, { label: "Shipped" }, { label: "Delivered" }]} />
    </Stack>
  );
}
