import { Device, Grid } from "@mitena-ui/react";

function Screen() {
  return (
    <div style={{ height: "100%", minHeight: 160, display: "grid", gridTemplateRows: "auto 1fr", background: "linear-gradient(160deg, var(--mi-brand-50), var(--mi-surface))" }}>
      <div style={{ padding: "10px 14px", fontWeight: 700, borderBottom: "1px solid var(--mi-border)" }}>Mitena UI</div>
      <div style={{ padding: 14, display: "grid", gap: 8, alignContent: "start" }}>
        <span style={{ height: 10, width: "70%", borderRadius: 4, background: "var(--mi-brand-500)" }} />
        <span style={{ height: 8, width: "90%", borderRadius: 4, background: "var(--mi-border)" }} />
        <span style={{ height: 8, width: "60%", borderRadius: 4, background: "var(--mi-border)" }} />
      </div>
    </div>
  );
}

export default function Example() {
  return (
    <Grid min="14rem" gap={6} style={{ alignItems: "end" }}>
      <Device type="browser" url="app.mitena.dev/dashboard"><Screen /></Device>
      <Device type="laptop"><Screen /></Device>
      <div style={{ display: "flex", gap: 24, alignItems: "end", justifyContent: "center" }}>
        <Device type="phone" style={{ width: "9rem" }}><Screen /></Device>
        <Device type="tablet" style={{ width: "12rem" }}><Screen /></Device>
      </div>
    </Grid>
  );
}
