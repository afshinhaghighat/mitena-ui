import { Menu } from "@motifspan/react";

export default function Example() {
  return (
    <Menu
      label="Actions"
      items={[
        { label: "Rename", onSelect: () => console.log("rename") },
        { label: "Duplicate" },
        { type: "separator" },
        { label: "Archive", intent: "danger" },
      ]}
    />
  );
}
