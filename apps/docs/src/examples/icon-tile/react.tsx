import { IconTile, Inline, Stack } from "@mitena-ui/react";
import { ChartColumn as Chart, FileText as Doc, ShieldCheck as Shield, Zap as Bolt } from "lucide-react";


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
