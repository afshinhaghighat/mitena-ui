import { Spinner } from "@mitena-ui/react";

export default function Example() {
  return (
    <div className="mi-inline" data-gap="3">
      <Spinner label="Loading orders" />
      <span className="mi-text-muted">Loading orders…</span>
    </div>
  );
}
