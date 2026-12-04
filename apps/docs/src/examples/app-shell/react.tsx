import { AppShell, Heading, NavList } from "@motifspan/react";

export default function Example() {
  return (
    <div style={{ height: 360, overflow: "auto", border: "1px solid var(--ms-border)", borderRadius: "var(--ms-radius-lg)" }}>
      <AppShell
        sidebar={<NavList label="Main" items={[{ label: "Overview", href: "#", current: true }, { label: "Orders", href: "#", count: 4 }, { label: "Settings", href: "#" }]} />}
        header={<strong>Acme Ops</strong>}
      >
        <Heading level={2}>Overview</Heading>
        <p>Sticky sidebar on wide screens; a drawer on narrow ones.</p>
      </AppShell>
    </div>
  );
}
