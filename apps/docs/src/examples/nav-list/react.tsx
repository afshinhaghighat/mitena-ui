import { NavList } from "@mitena-ui/react";

export default function Example() {
  return (
    <div style={{ maxWidth: 260 }}>
      <NavList label="Workspace" items={[{ label: "Inbox", href: "#", current: true, count: 3 }, { label: "Projects", href: "#" }, { label: "Archive", href: "#" }]} />
    </div>
  );
}
