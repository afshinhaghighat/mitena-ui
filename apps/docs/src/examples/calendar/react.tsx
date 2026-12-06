import { Calendar, Inline } from "@mitena-ui/react";
import { useState } from "react";

export default function Example() {
  const [date, setDate] = useState("2026-12-18");
  return (
    <Inline gap={6} style={{ alignItems: "flex-start" }}>
      <Calendar value={date} onChange={setDate} min="2026-12-08" max="2027-02-28" isDateDisabled={(d) => new Date(d).getUTCDay() === 0} />
      <p>
        Selected: <strong>{date}</strong>
        <br />
        <small>Sundays and days before Dec 8 are unavailable.</small>
      </p>
    </Inline>
  );
}
