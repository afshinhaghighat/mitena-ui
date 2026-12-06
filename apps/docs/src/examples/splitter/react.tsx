import { Splitter, Stack } from "@mitena-ui/react";

export default function Example() {
  return (
    <Stack gap={6}>
      <Splitter defaultSize={35} min={20} max={70} label="Resize folder list" style={{ height: 220 }}>
        {[
          <div key="a" style={{ padding: 20, height: "100%" }}><strong>Folders</strong><p className="mi-text-muted">Inbox · Drafts · Sent · Archive</p></div>,
          <div key="b" style={{ padding: 20, height: "100%" }}><strong>Message</strong><p className="mi-text-muted">Drag the handle, or focus it and press the arrow keys.</p></div>,
        ]}
      </Splitter>
      <Splitter orientation="vertical" defaultSize={55} label="Resize editor" style={{ height: 260 }}>
        {[
          <div key="a" style={{ padding: 20, height: "100%" }}><strong>Editor</strong></div>,
          <div key="b" style={{ padding: 20, height: "100%" }}><strong>Terminal</strong></div>,
        ]}
      </Splitter>
    </Stack>
  );
}
