import { useState } from "react";
import { Button, SegmentedControl, Stack } from "@motifspan/react";
import { OrderSummary, type OrderSummaryStatus } from "@acme/motifspan-extension";
import "@acme/motifspan-extension/styles.css";
import { sampleOrder } from "./data.ts";

/** Switch between the three declared states, and retry from the error state. */
export default function OrderSummaryExample() {
  const [status, setStatus] = useState<OrderSummaryStatus>("ready");
  const [retrying, setRetrying] = useState(false);
  const retry = () => {
    setRetrying(true);
    setTimeout(() => {
      setRetrying(false);
      setStatus("ready");
    }, 900);
  };
  return (
    <Stack gap={4}>
      <SegmentedControl
        label="State"
        name="order-summary-state"
        value={status}
        onValueChange={(value) => setStatus(value as OrderSummaryStatus)}
        options={[
          { value: "ready", label: "Ready" },
          { value: "loading", label: "Loading" },
          { value: "error", label: "Error" },
        ]}
      />
      <OrderSummary
        status={status}
        order={sampleOrder}
        onRetry={retry}
        retrying={retrying}
        actions={
          <>
            <Button>Track order</Button>
            <Button intent="ghost">Download invoice</Button>
          </>
        }
      />
    </Stack>
  );
}
