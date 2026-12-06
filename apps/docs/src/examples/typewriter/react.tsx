import { Typewriter } from "@mitena-ui/motion/react";

export default function Example() {
  return (
    <div style={{ padding: "32px 0" }}>
      <h2 style={{ fontFamily: "var(--mi-font-heading)", fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1.1, margin: 0, fontSize: "clamp(1.6rem, 4vw, 2.4rem)" }}>
        Same components in <Typewriter words={["React.", "Astro.", "Vue.", "plain HTML."]} style={{ color: "var(--mi-action)" }} />
      </h2>
    </div>
  );
}
