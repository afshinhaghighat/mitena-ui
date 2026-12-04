import { Tabs } from "@motifspan/react";

export default function Example() {
  return (
    <Tabs
      label="Account settings"
      items={[
        { value: "profile", label: "Profile", content: <p>Name, avatar and public links.</p> },
        { value: "team", label: "Team", content: <p>Invite people and manage roles.</p>, disabled: true },
        { value: "billing", label: "Billing", content: <p>Plan, invoices and payment method.</p> },
      ]}
    />
  );
}
