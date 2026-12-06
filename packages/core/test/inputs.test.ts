import { describe, expect, it } from "vitest";
import { acceptsFile, defaultPasswordRules, formatBytes, formatTime, matchesQuery, normalizeText, parseTime, passwordRule, passwordStrength, stepValue, timeSlots } from "../src/index.ts";

describe("password strength", () => {
  it("scores by the share of rules met", () => {
    expect(passwordStrength("").level).toBe("empty");
    expect(passwordStrength("Fjord-2026-blue").level).toBe("strong");
    expect(passwordStrength("fjordblue").score).toBe(1);
    expect(passwordStrength("fjordblue1").level).toBe("fair");
    expect(passwordStrength("Fjordblue1").level).toBe("good");
  });

  it("never rates a short password above weak", () => {
    const result = passwordStrength("Aa1!", defaultPasswordRules(12));
    expect(result.passed).toEqual(["upper", "lower", "number", "symbol"]);
    expect(result.level).toBe("weak");
  });

  it("builds rules from specs, with Unicode-aware tests", () => {
    expect(passwordRule("min:12").label).toBe("At least 12 characters");
    expect(passwordRule("upper", "Großbuchstabe").test("Äpfel")).toBe(true);
    expect(passwordRule("number").test("٣")).toBe(true);
    expect(() => passwordRule("emoji")).toThrow();
  });
});

describe("time helpers", () => {
  it("generates slots between bounds", () => {
    expect(timeSlots({ step: 30, start: "09:00", end: "10:30" })).toEqual(["09:00", "09:30", "10:00", "10:30"]);
    expect(timeSlots({ step: 0 })).toEqual([]);
  });

  it("formats times in the locale's clock", () => {
    expect(formatTime("14:30", "en-US").replace(/\s/u, " ")).toBe("2:30 PM");
    expect(formatTime("14:30", "de")).toBe("14:30");
    expect(formatTime("09:05", "en-GB", { hour12: false })).toBe("09:05");
  });

  it("parses loose typed times", () => {
    expect(parseTime("9")).toBe("09:00");
    expect(parseTime("930")).toBe("09:30");
    expect(parseTime("9:30 pm")).toBe("21:30");
    expect(parseTime("12am")).toBe("00:00");
    expect(parseTime("21.45")).toBe("21:45");
    expect(parseTime("25:00")).toBeNull();
    expect(parseTime("13pm")).toBeNull();
    expect(parseTime("soon")).toBeNull();
  });
});

describe("filtering", () => {
  it("ignores case, accents and word order", () => {
    expect(normalizeText("Café ")).toBe("cafe");
    expect(matchesQuery("Grace Hopper", "hop gra")).toBe(true);
    expect(matchesQuery("Zürich", "zur")).toBe(true);
    expect(matchesQuery("Berlin", "paris")).toBe(false);
    expect(matchesQuery("anything", "  ")).toBe(true);
  });
});

describe("stepValue", () => {
  it("steps, snaps and clamps without float noise", () => {
    expect(stepValue(1, 1, { min: 0, max: 3 })).toBe(2);
    expect(stepValue(3, 1, { min: 0, max: 3 })).toBe(3);
    expect(stepValue(0.2, 1, { step: 0.1 })).toBe(0.3);
    expect(stepValue(2.3, 1, { min: 0, step: 0.5 })).toBe(2.5);
    expect(stepValue(2.3, -1, { min: 0, step: 0.5 })).toBe(2);
    expect(stepValue(NaN, 1, { min: 5 })).toBe(6);
  });
});

describe("files", () => {
  it("formats sizes and checks accept rules", () => {
    expect(formatBytes(512)).toBe("512 bytes");
    expect(formatBytes(1_400_000)).toBe("1.4 MB");
    expect(acceptsFile({ name: "Report.PDF", type: "application/pdf" }, ".pdf,image/*")).toBe(true);
    expect(acceptsFile({ name: "a.png", type: "image/png" }, ".pdf,image/*")).toBe(true);
    expect(acceptsFile({ name: "a.zip", type: "application/zip" }, ".pdf,image/*")).toBe(false);
    expect(acceptsFile({ name: "a.zip", type: "" }, undefined)).toBe(true);
  });
});
