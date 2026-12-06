import { describe, expect, it } from "vitest";
import { computeAtPoint, computeFloating } from "../src/index.ts";

describe("floating placement", () => {
  const vp = { width: 800, height: 600 };
  const size = { width: 200, height: 100 };
  it("places below the anchor, aligned to its start", () => {
    expect(computeFloating({ x: 100, y: 100, width: 80, height: 32 }, size, vp)).toEqual({ x: 100, y: 140, placement: "bottom-start" });
  });
  it("flips to the other side when there is no room", () => {
    expect(computeFloating({ x: 100, y: 540, width: 80, height: 32 }, size, vp).placement).toBe("top-start");
  });
  it("mirrors start alignment and horizontal sides in RTL", () => {
    expect(computeFloating({ x: 500, y: 100, width: 80, height: 32 }, size, vp, { rtl: true }).x).toBe(380);
    expect(computeFloating({ x: 500, y: 100, width: 80, height: 32 }, size, vp, { placement: "right", rtl: true }).placement).toBe("left");
  });
  it("clamps inside the viewport", () => {
    expect(computeFloating({ x: 760, y: 100, width: 30, height: 30 }, size, vp).x).toBe(592);
  });
  it("opens context menus at the pointer and shifts them on screen", () => {
    expect(computeAtPoint({ x: 50, y: 50 }, size, vp)).toEqual({ x: 50, y: 50 });
    expect(computeAtPoint({ x: 750, y: 580 }, size, vp)).toEqual({ x: 550, y: 480 });
  });
});
