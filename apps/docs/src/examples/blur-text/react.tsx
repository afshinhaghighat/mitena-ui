import { BlurText } from "@mitena-ui/motion/react";

export default function Example() {
  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 560, padding: "24px 0" }}>
      <p className="mi-eyebrow" style={{ margin: 0 }}>Mitena UI 0.2</p>
      <BlurText as="h2" style={{ fontFamily: "var(--mi-font-heading)", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.1, margin: 0, fontSize: "clamp(1.8rem, 4vw, 2.6rem)" }}>Interfaces that feel calm, fast and yours</BlurText>
      <BlurText as="p" stagger={0.03} className="mi-text-muted" style={{ margin: 0 }}>Scroll this page back up and down: every heading sharpens in as it arrives.</BlurText>
    </div>
  );
}
