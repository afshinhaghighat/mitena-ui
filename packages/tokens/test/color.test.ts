import { describe, expect, it } from "vitest";
import { contrastRatio, generateRamp, hexToOklch, oklchToHex, parseHex, RAMP_STEPS } from "../src/color.ts";

describe("color helpers", () => {
  it("parses short and long hex", () => {
    expect(parseHex("#fff")).toEqual({ r: 255, g: 255, b: 255, a: 1 });
    expect(parseHex("#00000080")?.a).toBeCloseTo(0.5, 2);
    expect(parseHex("red")).toBeNull();
  });

  it("computes WCAG contrast", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBe(21);
    expect(contrastRatio("#777777", "#ffffff")).toBeCloseTo(4.48, 1);
  });

  it("round-trips OKLCH", () => {
    const lch = hexToOklch("#4639a8")!;
    expect(oklchToHex(lch)).toBe("#4639a8");
  });

  it("generates a light-to-dark ramp that stays in gamut", () => {
    const ramp = generateRamp("#2d6a4f");
    expect(Object.keys(ramp).map(Number)).toEqual([...RAMP_STEPS]);
    expect(contrastRatio(ramp[50], "#ffffff")).toBeLessThan(1.15);
    expect(contrastRatio(ramp[900], "#ffffff")).toBeGreaterThan(10);
  });
});
