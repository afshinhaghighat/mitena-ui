import { Button, ButtonGroup } from "@mitena-ui/react";

export default function Example() {
  return (
    <ButtonGroup label="Text alignment">
      <Button intent="secondary">Left</Button>
      <Button intent="secondary">Center</Button>
      <Button intent="secondary">Right</Button>
    </ButtonGroup>
  );
}
