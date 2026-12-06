import { Carousel, Stack } from "@mitena-ui/react";
import type { CSSProperties } from "react";

const slide: CSSProperties = { aspectRatio: "16 / 10", display: "grid", alignContent: "end", gap: 4, padding: 20, color: "#fff", fontSize: "0.95rem" };

export default function Example() {
  return (
    <Stack gap={8}>
      <Carousel label="Featured trips" style={{ maxWidth: 640 }}>
        <div style={{ ...slide, background: "linear-gradient(135deg, #155dfc, #7c3aed)" }}><strong>Aurora</strong><span>Northern lights tour</span></div>
        <div style={{ ...slide, background: "linear-gradient(135deg, #f59e0b, #db2777)" }}><strong>Dunes</strong><span>Desert stargazing</span></div>
        <div style={{ ...slide, background: "linear-gradient(135deg, #0891b2, #155dfc)" }}><strong>Fjord</strong><span>Kayak at sunrise</span></div>
        <div style={{ ...slide, background: "linear-gradient(135deg, #16a34a, #0d9488)" }}><strong>Canopy</strong><span>Rainforest walk</span></div>
        <div style={{ ...slide, background: "linear-gradient(135deg, #64748b, #0ea5e9)" }}><strong>Glacier</strong><span>Ice cave trek</span></div>
      </Carousel>
      <Carousel label="More trips" perView={3} arrows={false}>
        <div style={{ ...slide, background: "linear-gradient(135deg, #155dfc, #7c3aed)" }}><strong>Aurora</strong><span>Northern lights tour</span></div>
        <div style={{ ...slide, background: "linear-gradient(135deg, #f59e0b, #db2777)" }}><strong>Dunes</strong><span>Desert stargazing</span></div>
        <div style={{ ...slide, background: "linear-gradient(135deg, #0891b2, #155dfc)" }}><strong>Fjord</strong><span>Kayak at sunrise</span></div>
        <div style={{ ...slide, background: "linear-gradient(135deg, #16a34a, #0d9488)" }}><strong>Canopy</strong><span>Rainforest walk</span></div>
        <div style={{ ...slide, background: "linear-gradient(135deg, #64748b, #0ea5e9)" }}><strong>Glacier</strong><span>Ice cave trek</span></div>
      </Carousel>
    </Stack>
  );
}
