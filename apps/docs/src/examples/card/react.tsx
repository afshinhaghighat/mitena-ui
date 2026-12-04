import { Badge, Button, Card, CardBody, CardFooter, CardHeader, CardTitle } from "@motifspan/react";

export default function Example() {
  return (
    <Card style={{ maxWidth: 360 }}>
      <CardHeader>
        <CardTitle>Starter plan</CardTitle>
        <Badge tone="brand">Popular</Badge>
      </CardHeader>
      <CardBody>Everything a small team needs: 5 projects, shared themes and Figma sync.</CardBody>
      <CardFooter>
        <Button>Choose plan</Button>
        <Button intent="ghost">Compare</Button>
      </CardFooter>
    </Card>
  );
}
