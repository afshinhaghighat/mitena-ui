import { Button, Dialog, Field, Input } from "@motifspan/react";

export default function Example() {
  return (
    <Dialog
      title="Invite a teammate"
      description="They will get an email with a link to join."
      trigger={<Button>Invite teammate</Button>}
      footer={<Button type="submit" form="invite-form">Send invite</Button>}
    >
      <form id="invite-form" onSubmit={(e) => e.preventDefault()}>
        <Field label="Email" hint="Use their work address">
          <Input type="email" required />
        </Field>
      </form>
    </Dialog>
  );
}
