import { SegmentedControl } from "@motifspan/react";

export default function Example() {
  return (
    <SegmentedControl
      label="View"
      name="view"
      defaultValue="week"
      options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]}
    />
  );
}
