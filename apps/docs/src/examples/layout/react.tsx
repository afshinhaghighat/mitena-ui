import { Card, Container, Grid, Inline, Stack } from "@mitena-ui/react";

export default function Example() {
  return (
    <Container size="sm">
      <Stack gap={4}>
        <Inline justify="between"><strong>Stack, Inline and Grid</strong><span className="mi-text-muted">token gaps</span></Inline>
        <Grid min="8rem" gap={3}>
          {["One", "Two", "Three", "Four"].map((n) => <Card key={n} variant="sunken" padding="sm">{n}</Card>)}
        </Grid>
      </Stack>
    </Container>
  );
}
