import { GlitchText } from "@mitena-ui/motion/react";
import { Button } from "@mitena-ui/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 12, justifyItems: "start", padding: "24px 0" }}>
      <GlitchText as="h2" trigger="always" style={{ fontFamily: "var(--mi-font-heading)", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.1, margin: 0, fontSize: "clamp(3rem, 9vw, 5rem)" }}>404</GlitchText>
      <p style={{ margin: 0 }}>This page drifted off the grid. <GlitchText as="strong">Hover me</GlitchText> for a smaller glitch.</p>
      <Button intent="secondary" size="sm">Back to home</Button>
    </div>
  );
}
