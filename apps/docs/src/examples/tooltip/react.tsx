import { IconButton, Tooltip } from "@mitena-ui/react";
import { Copy } from "lucide-react";

export default function Example() {
  return (
    <Tooltip content="Copy link">
      <IconButton label="Copy link" intent="secondary">
        <Copy />
      </IconButton>
    </Tooltip>
  );
}
