import { Field, Select } from "@mitena-ui/react";

export default function Example() {
  return (
    <Field label="Country">
      <Select placeholder="Choose a country" options={[{ value: "de", label: "Germany" }, { value: "ir", label: "Iran" }, { value: "pt", label: "Portugal" }]} />
    </Field>
  );
}
