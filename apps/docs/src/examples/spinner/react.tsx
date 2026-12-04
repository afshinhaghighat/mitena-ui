import { Spinner } from "@motifspan/react";

export default function Example() {
  return (
    <div className="ms-inline" data-gap="3">
      <Spinner label="Loading orders" />
      <span className="ms-text-muted">Loading orders…</span>
    </div>
  );
}
