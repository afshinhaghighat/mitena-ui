import { SplitText } from "@mitena-ui/motion/react";

export default function Example() {
  return (
    <div style={{ padding: "32px 0" }}>
      <SplitText as="h2" style={{ fontFamily: "var(--mi-font-heading)", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.1, margin: 0, fontSize: "clamp(2.4rem, 7vw, 4rem)" }}>Hello, world.</SplitText>
    </div>
  );
}
