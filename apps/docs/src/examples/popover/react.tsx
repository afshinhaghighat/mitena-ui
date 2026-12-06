import { Button, Field, Input, Popover, Select, Stack, Switch } from "@mitena-ui/react";
import { Settings2, Share2 } from "lucide-react";
import { useState } from "react";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 12, minHeight: 300, alignItems: "flex-start" }}>
      <Popover
        title="Share this board"
        open={open}
        onOpenChange={setOpen}
        trigger={<Button><Share2 size={16} aria-hidden="true" /> Share</Button>}
        footer={<><Button intent="secondary" size="sm" onClick={() => setOpen(false)}>Cancel</Button><Button size="sm" onClick={() => setOpen(false)}>Send invite</Button></>}
      >
        <Stack gap={3} style={{ minWidth: 280 }}>
          <Field label="Email">
            <Input type="email" placeholder="name@company.com" />
          </Field>
          <Field label="Permission">
            <Select options={[{ value: "view", label: "Can view" }, { value: "edit", label: "Can edit" }]} />
          </Field>
        </Stack>
      </Popover>
      <Popover title="Display" placement="bottom-end" width="16rem" trigger={<Button intent="secondary" aria-label="Display settings"><Settings2 size={16} aria-hidden="true" /></Button>}>
        <Stack gap={3}>
          <Switch label="Compact rows" defaultChecked />
          <Switch label="Show avatars" />
        </Stack>
      </Popover>
    </div>
  );
}
