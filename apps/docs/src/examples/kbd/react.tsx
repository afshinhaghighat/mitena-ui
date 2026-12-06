import { Kbd, KbdCombo, Stack } from "@mitena-ui/react";

export default function Example() {
  return (
    <Stack gap={3}>
      <p>Press <Kbd>/</Kbd> to focus search, <Kbd>Esc</Kbd> to close.</p>
      <p>Open the command menu with <KbdCombo keys={["⌘", "K"]} label="Command K" /> or <KbdCombo keys={["Ctrl", "K"]} label="Control K" />.</p>
      <p>Move between days with <Kbd>←</Kbd> <Kbd>→</Kbd> and between months with <KbdCombo keys={["Shift", "PgDn"]} />.</p>
      <p><Kbd size="lg">Enter</Kbd></p>
    </Stack>
  );
}
