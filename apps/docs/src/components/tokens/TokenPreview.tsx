import { useState } from "react";
import { Accordion, Avatar, Badge, Button, Callout, Card, CardBody, CardFooter, CardHeader, CardTitle, Checkbox, Field, Input, Pagination, Progress, SegmentedControl, Select, Stack, Switch, Tabs } from "@mitena-ui/react";

/** A compact board of real components that reads every kind of component token. */
export function TokenPreview() {
  const [page, setPage] = useState(2);
  return (
    <div className="tk-preview">
      <Card className="tk-preview-card">
        <CardHeader><CardTitle>Invite your team</CardTitle><Badge tone="brand">Pro</Badge></CardHeader>
        <CardBody>
          <Stack gap={3}>
            <Field label="Work email" hint="We send one invite per address."><Input placeholder="sara@studio.io" /></Field>
            <Field label="Role"><Select defaultValue="editor" options={[{ value: "editor", label: "Editor" }, { value: "viewer", label: "Viewer" }]} /></Field>
            <div className="tk-preview-row">
              <Switch label="Send a welcome email" defaultChecked />
              <Checkbox label="Copy me" defaultChecked />
            </div>
          </Stack>
        </CardBody>
        <CardFooter><Button>Send invite</Button><Button intent="ghost">Cancel</Button></CardFooter>
      </Card>
      <div className="tk-preview-side">
        <div className="tk-preview-row">
          <Button size="sm" intent="secondary">Small</Button>
          <Button intent="secondary">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
        <div className="tk-preview-row">
          <Badge tone="success" dot>Active</Badge><Badge tone="warning" dot>Pending</Badge><Badge tone="danger">Overdue</Badge><Badge tone="accent">New</Badge>
        </div>
        <SegmentedControl label="Range" name="tk-range-demo" defaultValue="week" options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
        <Tabs label="Sections" items={[{ value: "a", label: "Overview", content: <p className="tk-preview-muted">Seats, usage and billing at a glance.</p> }, { value: "b", label: "Members", content: <p className="tk-preview-muted">Six people in this workspace.</p> }, { value: "c", label: "Billing", content: <p className="tk-preview-muted">Next invoice on 1 January.</p> }]} />
        <div className="tk-preview-row">
          <Avatar name="Sara Ahmadi" /><Avatar name="Leo Park" size="sm" /><Avatar name="Mina Rad" size="lg" />
          <Progress value={64} label="Seats used" className="tk-preview-progress" />
        </div>
        <Callout tone="info" title="Every value here is a token">Change one and only the parts that read it move.</Callout>
        <Accordion items={[{ id: "q1", title: "Can I theme a single component?", content: "Yes: override its component token, such as --mi-button-radius." }]} />
        <Pagination page={page} pageCount={5} onPageChange={setPage} />
      </div>
    </div>
  );
}
