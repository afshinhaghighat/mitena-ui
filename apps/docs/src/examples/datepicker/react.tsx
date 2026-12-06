import { DatePicker, Field, Inline } from "@mitena-ui/react";

export default function Example() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Inline gap={4} align="end">
        <Field label="Check-in">{() => <DatePicker label="Check-in" name="checkin" defaultValue="2026-12-18" min="2026-12-06" />}</Field>
        <Field label="Check-out">{() => <DatePicker label="Check-out" name="checkout" min="2026-12-07" />}</Field>
      </Inline>
    </form>
  );
}
