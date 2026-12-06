import { RangeSlider, Stack } from "@mitena-ui/react";
import { useState } from "react";

export default function Example() {
  const [budget, setBudget] = useState(1200);
  return (
    <Stack gap={6} style={{ maxWidth: 420 }}>
      <RangeSlider label="Volume" defaultValue={40} format={(v) => `${v}%`} />
      <RangeSlider label="Max nightly price" min={50} max={500} step={10} defaultValue={180} format={(v) => `€${v}`} ticks={["€50", "€200", "€350", "€500"]} />
      <RangeSlider label="Monthly budget" min={0} max={5000} step={100} value={budget} onValueChange={setBudget} format={(v) => v.toLocaleString("en", { style: "currency", currency: "USD", maximumFractionDigits: 0 })} />
      <RangeSlider label="Opacity" defaultValue={70} disabled format={(v) => `${v}%`} />
    </Stack>
  );
}
