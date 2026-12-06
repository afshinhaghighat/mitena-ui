import { GradientText } from "@mitena-ui/motion/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 16, padding: "24px 0", maxWidth: 620 }}>
      <h2 style={{ fontFamily: "var(--mi-font-heading)", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.1, margin: 0, fontSize: "clamp(1.8rem, 4.5vw, 2.8rem)" }}>
        Design systems, <GradientText>without the busywork</GradientText>
      </h2>
      <p className="mi-text-muted" style={{ margin: 0 }}>The gradient comes from the brand tokens, so it changes with the brand switcher above.</p>
    </div>
  );
}
