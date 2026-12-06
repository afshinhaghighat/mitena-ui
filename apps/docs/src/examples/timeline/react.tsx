import { Timeline, TimelineItem } from "@mitena-ui/react";

export default function Example() {
  return (
    <Timeline aria-label="Order history" style={{ maxWidth: 480 }}>
      <TimelineItem title="Delivered" time="Today, 14:20" dateTime="2026-12-06T14:20" tone="success">Left at the front desk. Signed by A. Rahimi.</TimelineItem>
      <TimelineItem title="Out for delivery" time="Today, 08:05" dateTime="2026-12-06T08:05">With courier, 12 stops away.</TimelineItem>
      <TimelineItem title="Delayed at hub" time="Dec 5, 21:40" dateTime="2026-12-05T21:40" tone="warning">Weather delay in Hamburg. New estimate: tomorrow.</TimelineItem>
      <TimelineItem title="Order placed" time="Dec 3, 10:12" dateTime="2026-12-03T10:12" tone="neutral" />
    </Timeline>
  );
}
