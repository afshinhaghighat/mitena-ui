import { CircularText } from "@mitena-ui/motion/react";
import { ArrowDown, Sparkles } from "lucide-react";

export default function Example() {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 40, alignItems: "center", padding: "16px 0" }}>
      <CircularText size="10rem" center={<span className="mi-icon-tile" data-tone="action" data-size="lg" data-shape="circle"><Sparkles size={28} aria-hidden="true" /></span>}>
        {"Mitena UI · Open source · Free forever · "}
      </CircularText>
      <CircularText size="7rem" duration={12} style={{ color: "var(--mi-text-muted)" }} center={<ArrowDown size={20} aria-hidden="true" />}>
        {"Scroll to explore · Scroll to explore · "}
      </CircularText>
    </div>
  );
}
