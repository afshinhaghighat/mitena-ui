import { Button, Drawer, NavList } from "@mitena-ui/react";

export default function Example() {
  return (
    <Drawer title="Filters" side="end" trigger={<Button intent="secondary">Open filters</Button>}>
      <NavList label="Collections" items={[{ label: "All products", href: "#", current: true }, { label: "Cups", href: "#", count: 12 }, { label: "Bowls", href: "#", count: 8 }]} />
    </Drawer>
  );
}
