import { AlertDialog, Button } from "@motifspan/react";

export default function Example() {
  return (
    <AlertDialog
      title="Delete this project?"
      description="All 24 pages and their history will be removed. This can't be undone."
      trigger={<Button intent="danger">Delete project</Button>}
      confirmLabel="Delete project"
      cancelLabel="Keep it"
      intent="danger"
      onConfirm={() => new Promise((resolve) => setTimeout(resolve, 800))}
    />
  );
}
