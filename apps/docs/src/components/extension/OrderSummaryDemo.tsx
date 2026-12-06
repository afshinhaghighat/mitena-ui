import { MitenaProvider } from "@mitena-ui/react";
import Example from "../../../../../examples/acme-extension/examples/order-summary/react.tsx";

/** The extension's own documented example, rendered as an island. */
export default function OrderSummaryDemo() {
  return (
    <MitenaProvider>
      <Example />
    </MitenaProvider>
  );
}
