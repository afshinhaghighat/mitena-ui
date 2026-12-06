import { Breadcrumb } from "@mitena/react";

export default function Example() {
  return (
    <Breadcrumb items={[{ label: "Home", href: "#" }, { label: "Components", href: "#" }, { label: "Breadcrumb" }]} />
  );
}
