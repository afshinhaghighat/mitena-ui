import { FocusText } from "@mitena-ui/motion/react";

export default function Example() {
  return (
    <figure style={{ margin: 0, padding: "24px 0", maxWidth: 620 }}>
      <FocusText as="p" style={{ fontSize: "clamp(1.3rem, 3vw, 1.8rem)", fontWeight: 600, lineHeight: 1.35, margin: 0 }}>Good design is as little design as possible, and every detail left is there for a reason.</FocusText>
      <figcaption className="mi-text-muted" style={{ marginTop: 12, fontSize: 14 }}>Hover a word to bring it into focus.</figcaption>
    </figure>
  );
}
