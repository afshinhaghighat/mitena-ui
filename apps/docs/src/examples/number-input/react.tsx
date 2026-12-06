import { Field, NumberInput } from "@mitena-ui/react";
import { useState } from "react";

export default function Example() {
  const [guests, setGuests] = useState<number | null>(2);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 28, alignItems: "flex-start" }}>
      <Field label="Guests" hint={guests === 8 ? "Maximum for this room" : "Up to 8"}>
        <NumberInput value={guests} onValueChange={setGuests} min={1} max={8} />
      </Field>
      <Field label="Dose (ml)">
        <NumberInput defaultValue={2.5} min={0} max={10} step={0.5} />
      </Field>
      <Field label="Port">
        <NumberInput variant="stacked" defaultValue={8080} min={1} max={65535} style={{ ["--mi-number-width" as string]: "7rem" }} />
      </Field>
    </div>
  );
}
