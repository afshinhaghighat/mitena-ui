import { Field, MitenaProvider, TimePicker } from "@mitena-ui/react";
import { useState } from "react";

export default function Example() {
  const [start, setStart] = useState("09:30");
  return (
    <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", alignItems: "start", minHeight: 300 }}>
      <Field label="Starts" hint={`Value: ${start || "none"}`}>
        <TimePicker value={start} onValueChange={setStart} min="08:00" max="18:00" step={30} name="start" />
      </Field>
      <Field label="Reminder" hint="Type a time, e.g. 7:45 pm">
        <TimePicker step={15} placeholder="Any time" />
      </Field>
      <MitenaProvider locale="de">
        <Field label="Abholung (de)">
          <TimePicker defaultValue="14:00" min="10:00" max="20:00" step={60} />
        </Field>
      </MitenaProvider>
    </div>
  );
}
