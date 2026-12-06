import { Button } from "@mitena-ui/react";

export default function Example() {
  return (
    <div className="mi-inline" data-gap="3">
      <Button>Save changes</Button>
      <Button intent="secondary">Preview</Button>
      <Button intent="ghost">Cancel</Button>
      <Button intent="danger">Delete</Button>
      <Button loading>Publishing</Button>
      <Button size="sm" disabled>Disabled</Button>
    </div>
  );
}
