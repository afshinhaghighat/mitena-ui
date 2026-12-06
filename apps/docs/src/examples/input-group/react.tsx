import { Button, Field, Input, InputGroup, Select } from "@mitena-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 20, gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", alignItems: "start" }}>
      <Field label="Website">
        <InputGroup prefix="https://" variant="filled">
          <Input placeholder="mitena.dev" />
        </InputGroup>
      </Field>
      <Field label="Price" hint="Before tax">
        <InputGroup prefix="€" suffix="EUR">
          <Input inputMode="decimal" placeholder="0.00" />
        </InputGroup>
      </Field>
      <Field label="Handle">
        <InputGroup prefix="@">
          <Input placeholder="afshin" />
        </InputGroup>
      </Field>
      <Field label="Weight">
        <InputGroup>
          <Input inputMode="decimal" defaultValue="2.5" />
          <Select aria-label="Unit" options={[{ value: "kg", label: "kg" }, { value: "lb", label: "lb" }]} />
        </InputGroup>
      </Field>
      <Field label="Invite by email">
        <InputGroup>
          <Input type="email" placeholder="name@company.com" />
          <Button>Send invite</Button>
        </InputGroup>
      </Field>
    </div>
  );
}
