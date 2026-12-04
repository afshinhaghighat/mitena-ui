import { IconButton, Tooltip } from "@motifspan/react";

export default function Example() {
  return (
    <Tooltip content="Copy link">
      <IconButton label="Copy link" intent="secondary">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="7" y="7" width="10" height="10" rx="2" /><path d="M13 7V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h3" /></svg>
      </IconButton>
    </Tooltip>
  );
}
