import { afterEach, describe, expect, it } from "vitest";
import { applyThemePreview, listenForThemePreview, themeFromSearch } from "../src/index.ts";

afterEach(() => {
  document.getElementById("ms-theme-preview")?.remove();
  for (const a of ["data-ms-theme", "data-ms-brand", "dir", "lang"]) document.documentElement.removeAttribute(a);
});

describe("theme preview", () => {
  it("injects, replaces and removes override CSS", () => {
    applyThemePreview(document, { css: ":root{--ms-action:red}", theme: "dark", brand: "acme", dir: "rtl", locale: "fa" });
    const style = document.getElementById("ms-theme-preview")!;
    expect(style.textContent).toContain("red");
    expect(document.documentElement.dataset.msTheme).toBe("dark");
    expect(document.documentElement.dataset.msBrand).toBe("acme");
    expect(document.documentElement.dir).toBe("rtl");
    applyThemePreview(document, { css: ":root{--ms-action:blue}" });
    expect(document.querySelectorAll("#ms-theme-preview")).toHaveLength(1);
    applyThemePreview(document, { css: "" });
    expect(document.getElementById("ms-theme-preview")).toBeNull();
  });

  it("parses and validates query parameters", () => {
    expect(themeFromSearch("?theme=dark&brand=pomegranate&dir=rtl&locale=fa")).toEqual({ theme: "dark", brand: "pomegranate", dir: "rtl", locale: "fa" });
    expect(themeFromSearch("?theme=neon&brand=%22%3E&dir=up")).toEqual({});
  });

  it("only accepts messages from allowed origins", () => {
    const stop = listenForThemePreview(window, { origins: ["https://editor.test"] });
    window.dispatchEvent(new MessageEvent("message", { origin: "https://evil.test", data: { type: "motifspan:theme", theme: "dark" } }));
    expect(document.documentElement.dataset.msTheme).toBeUndefined();
    window.dispatchEvent(new MessageEvent("message", { origin: "https://editor.test", data: { type: "motifspan:theme", theme: "dark" } }));
    expect(document.documentElement.dataset.msTheme).toBe("dark");
    stop();
  });
});
