import { Badge } from "@mitena-ui/react";

export default function Example() {
  return (
    <div className="mi-inline" data-gap="2">
      <Badge>Draft</Badge>
      <Badge tone="brand">New</Badge>
      <Badge tone="accent">Beta</Badge>
      <Badge tone="success" dot>Paid</Badge>
      <Badge tone="warning" dot>Pending</Badge>
      <Badge tone="danger" dot>Failed</Badge>
      <Badge tone="info">Info</Badge>
    </div>
  );
}
