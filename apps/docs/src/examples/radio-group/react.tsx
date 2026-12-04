import { RadioGroup } from "@motifspan/react";

export default function Example() {
  return (
    <RadioGroup
      legend="Billing period"
      name="period"
      defaultValue="yearly"
      options={[
        { value: "monthly", label: "Monthly", description: "€12 per month" },
        { value: "yearly", label: "Yearly", description: "€120 per year, two months free" },
      ]}
    />
  );
}
