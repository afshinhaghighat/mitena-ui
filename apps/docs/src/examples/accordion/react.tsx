import { Accordion } from "@mitena-ui/react";

export default function Example() {
  return (
    <Accordion
      exclusive
      items={[
        { id: "ship", title: "Where do you ship?", content: "Across the EU, the UK and Switzerland.", defaultOpen: true },
        { id: "returns", title: "Can I return an order?", content: "Yes, within 30 days in original packaging." },
        { id: "care", title: "How do I care for the glaze?", content: "Dishwasher safe; hand-wash gold lustre." },
      ]}
    />
  );
}
