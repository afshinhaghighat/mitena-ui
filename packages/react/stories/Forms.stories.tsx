import type { Meta, StoryObj } from "@storybook/react-vite";
import { Checkbox, ErrorSummary, Field, Input, PasswordInput, RadioGroup, SegmentedControl, Stack, Switch, Textarea } from "../src/index.ts";

const meta = { title: "Actions and forms/Field", component: Field, args: { label: "Company name", children: null } } satisfies Meta<typeof Field>;
export default meta;
type Story = StoryObj<typeof meta>;

export const States: Story = {
  render: () => (
    <Stack style={{ maxWidth: 420 }}>
      <Field label="Company name" hint="As it appears on invoices" required><Input /></Field>
      <Field label="Email" error="Enter an email address like name@example.com" required><Input id="email" type="email" defaultValue="afshin@" /></Field>
      <Field label="Password"><PasswordInput /></Field>
      <Field label="Notes" optional><Textarea /></Field>
      <Field label="Disabled" disabled><Input defaultValue="Read only" /></Field>
      <Checkbox label="Send me product updates" description="About once a month." />
      <Switch label="Two-factor authentication" defaultChecked />
      <RadioGroup legend="Plan" name="plan" defaultValue="pro" options={[{ value: "free", label: "Free" }, { value: "pro", label: "Pro", description: "Most popular" }, { value: "team", label: "Team", disabled: true }]} />
      <SegmentedControl label="Density" name="density" defaultValue="comfortable" options={[{ value: "compact", label: "Compact" }, { value: "comfortable", label: "Comfortable" }]} />
    </Stack>
  ),
};

export const LongGermanLabels: Story = {
  name: "German label expansion",
  globals: { locale: "de" },
  render: () => (
    <Stack style={{ maxWidth: 320 }}>
      <ErrorSummary errors={[{ fieldId: "ust", message: "Geben Sie eine gültige Umsatzsteuer-Identifikationsnummer ein" }]} />
      <Field label="Umsatzsteuer-Identifikationsnummer" hint="Erforderlich für innergemeinschaftliche Lieferungen" error="Ungültiges Format" required><Input id="ust" /></Field>
    </Stack>
  ),
};
