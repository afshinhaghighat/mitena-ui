import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { AlertDialog, Button, Dialog, Drawer, Field, Input, NavList, Select, ThemeScope } from "../src/index.ts";

const meta = {
  title: "Overlays/Dialog",
  component: Dialog,
  args: { title: "Invite a teammate", description: "They get an email with a sign-in link.", size: "md", placement: "center" },
  parameters: { docs: { description: { component: "Registry ID `motifspan/dialog`. Native `<dialog>`: focus moves in on open and returns to the trigger; Escape and backdrop close." } } },
} satisfies Meta<typeof Dialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const WithForm: Story = {
  render: (args) => (
    <Dialog
      {...args}
      trigger={<Button>Invite</Button>}
      footer={
        <>
          <Button intent="ghost" data-ms-close>Cancel</Button>
          <Button type="submit" form="invite-form">Send invite</Button>
        </>
      }
    >
      <form id="invite-form" className="ms-stack" onSubmit={(e) => e.preventDefault()}>
        <Field label="Email" required><Input type="email" autoComplete="email" /></Field>
        <Field label="Role"><Select options={[{ value: "editor", label: "Editor" }, { value: "viewer", label: "Viewer" }]} /></Field>
      </form>
    </Dialog>
  ),
};

export const Controlled: Story = {
  render: function Render(args) {
    const [open, setOpen] = useState(false);
    return (
      <>
        <Button onClick={() => setOpen(true)}>Open controlled</Button>
        <p>Open: {String(open)}</p>
        <Dialog {...args} open={open} onOpenChange={setOpen} closeOnOutsideClick={false}>
          Backdrop clicks are ignored here; Escape and the close button still work.
        </Dialog>
      </>
    );
  },
};

export const NestedThemeAndRtl: Story = {
  name: "Inherits nested theme and direction",
  render: (args) => (
    <ThemeScope theme="dark" brand="pomegranate" locale="fa" style={{ padding: 24, borderRadius: 16, background: "var(--ms-surface)" }}>
      <Dialog {...args} title="دعوت از هم‌تیمی" description="یک ایمیل با لینک ورود دریافت می‌کنند." trigger={<Button>باز کردن</Button>}>
        <Field label="ایمیل"><Input type="email" dir="ltr" /></Field>
      </Dialog>
    </ThemeScope>
  ),
};

export const Confirm: Story = {
  render: () => (
    <AlertDialog
      title="Delete 3 orders?"
      description="This cannot be undone."
      confirmLabel="Delete"
      cancelLabel="Keep orders"
      intent="danger"
      trigger={<Button intent="danger">Delete selected</Button>}
      onConfirm={() => new Promise((r) => setTimeout(r, 800))}
    />
  ),
};

export const DrawerNavigation: Story = {
  render: () => (
    <Drawer side="start" title="Navigation" trigger={<Button intent="secondary">Open drawer</Button>}>
      <NavList label="Main" items={[{ label: "Dashboard", href: "#", current: true }, { label: "Orders", href: "#", count: 12 }, { label: "Settings", href: "#" }]} />
    </Drawer>
  ),
};
