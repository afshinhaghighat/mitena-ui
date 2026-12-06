import { DatePicker, Inline } from "@mitena-ui/react";

export default function Example() {
  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <Inline gap={4} style={{ alignItems: "flex-end" }}>
        <div className="mi-field">
          <label htmlFor="checkin" data-part="label">Check-in</label>
          <DatePicker id="checkin" label="Check-in" name="checkin" defaultValue="2026-12-18" min="2026-12-06" />
        </div>
        <div className="mi-field">
          <label htmlFor="checkout" data-part="label">Check-out</label>
          <DatePicker id="checkout" label="Check-out" name="checkout" min="2026-12-07" />
        </div>
      </Inline>
    </form>
  );
}
