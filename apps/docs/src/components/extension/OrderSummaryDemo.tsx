import { MotifspanProvider } from "@motifspan/react";
import Example from "../../../../../examples/acme-extension/examples/order-summary/react.tsx";

/** The extension's own documented example, rendered as an island. */
export default function OrderSummaryDemo() {
  return (
    <MotifspanProvider>
      <Example />
    </MotifspanProvider>
  );
}
