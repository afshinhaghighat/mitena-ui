import { IconTile, Inline, Stack } from "@mitena-ui/react";

const Bolt = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/></svg>
);
const Shield = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/></svg>
);
const Chart = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>
);
const Doc = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>
);

export default function Example() {
  return (
    <Stack gap={4}>
      <Inline gap={3}>
        <IconTile tone="action"><Bolt /></IconTile>
        <IconTile tone="success"><Shield /></IconTile>
        <IconTile tone="warning"><Chart /></IconTile>
        <IconTile tone="danger"><Doc /></IconTile>
        <IconTile tone="info"><Bolt /></IconTile>
        <IconTile tone="accent"><Shield /></IconTile>
      </Inline>
      <Inline gap={3}>
        <IconTile variant="solid"><Bolt /></IconTile>
        <IconTile variant="solid" tone="success" shape="circle"><Shield /></IconTile>
        <IconTile variant="outline" tone="accent"><Chart /></IconTile>
        <IconTile variant="outline" tone="neutral" shape="circle"><Doc /></IconTile>
      </Inline>
      <Inline gap={3} style={{ alignItems: "center" }}>
        <IconTile size="sm"><Bolt /></IconTile>
        <IconTile><Bolt /></IconTile>
        <IconTile size="lg"><Bolt /></IconTile>
      </Inline>
    </Stack>
  );
}
