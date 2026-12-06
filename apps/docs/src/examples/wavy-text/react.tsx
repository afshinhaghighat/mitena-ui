import { WavyText } from "@mitena-ui/motion/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 20, padding: "24px 0" }}>
      <WavyText as="h2" style={{ fontFamily: "var(--mi-font-heading)", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.1, margin: 0, fontSize: "clamp(2rem, 5vw, 3rem)", color: "var(--mi-action)" }}>Weekend mode</WavyText>
      <p role="status" style={{ margin: 0 }}>
        <WavyText height={0.15} duration={1.1}>Loading your dashboard…</WavyText>
      </p>
    </div>
  );
}
