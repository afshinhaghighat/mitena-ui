import { Card, CardBody, Columns, Stack } from "@mitena-ui/react";

const Box = ({ children }: { children: string }) => (
  <Card variant="outlined"><CardBody>{children}</CardBody></Card>
);

export default function Example() {
  return (
    <Stack gap={6}>
      <Columns cols={3}>
        <Box>One third</Box>
        <Box>One third</Box>
        <Box>One third</Box>
      </Columns>
      <Columns split="1-2">
        <Box>Sidebar</Box>
        <Box>Main content, twice as wide</Box>
      </Columns>
      <Columns cols={3} divided>
        <div><strong>99.99%</strong><p className="mi-text-muted">Uptime</p></div>
        <div><strong>120 ms</strong><p className="mi-text-muted">Median latency</p></div>
        <div><strong>4.9/5</strong><p className="mi-text-muted">Satisfaction</p></div>
      </Columns>
    </Stack>
  );
}
