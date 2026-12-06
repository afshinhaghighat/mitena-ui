import { afterEach, describe, expect, it, vi } from "vitest";
import { graphemes, words } from "../src/text.ts";
import { initTextEffects, mountDynamicText, mountTypewriter } from "../src/effects.ts";

const reduced = (on: boolean) => vi.stubGlobal("matchMedia", (q: string) => ({ matches: on && q.includes("reduce"), addEventListener() {}, removeEventListener() {} }));

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("splitting", () => {
  it("keeps emoji and combined marks whole and joins words back losslessly", () => {
    expect(graphemes("hi 👋🏽!")).toEqual(["h", "i", " ", "👋🏽", "!"]);
    expect(words("Ship  it now").join("")).toBe("Ship  it now");
  });
});

describe("initTextEffects", () => {
  it("splits text into hidden pieces and keeps a readable copy", () => {
    reduced(true);
    document.body.innerHTML = `<h2 class="mi-text-effect" data-mi-text-effect="blur">Design faster</h2><span data-mi-text-effect="split">Hi</span>`;
    initTextEffects();
    const blur = document.querySelector("h2")!;
    expect(blur.querySelector(".mi-visually-hidden")!.textContent).toBe("Design faster");
    expect(blur.querySelector('[data-part="visual"]')!.getAttribute("aria-hidden")).toBe("true");
    expect([...blur.querySelectorAll('[data-part="piece"]')].map((p) => p.textContent)).toEqual(["Design", "faster"]);
    expect(document.querySelectorAll('[data-mi-text-effect="split"] [data-part="piece"]')).toHaveLength(2);
  });

  it("binds once and skips React-managed elements", () => {
    reduced(true);
    document.body.innerHTML = `<span data-mi-text-effect="split">Ab</span><span data-mi-text-effect="split" data-mi-managed>Cd</span>`;
    initTextEffects();
    initTextEffects();
    const [a, b] = document.querySelectorAll("span[data-mi-text-effect]");
    expect(a!.querySelectorAll('[data-part="piece"]')).toHaveLength(2);
    expect(b!.textContent).toBe("Cd");
  });

  it("places circular letters around the ring and keeps the center", () => {
    reduced(true);
    document.body.innerHTML = `<span data-mi-text-effect="circular">ABCD<span data-part="center">★</span></span>`;
    initTextEffects();
    const pieces = [...document.querySelectorAll<HTMLElement>('[data-part="piece"]')];
    expect(pieces.map((p) => p.style.getPropertyValue("--_angle"))).toEqual(["0deg", "90deg", "180deg", "270deg"]);
    expect(document.querySelector('[data-part="center"]')!.textContent).toBe("★");
    expect(document.querySelector(".mi-visually-hidden")!.textContent).toBe("ABCD");
  });
});

describe("typewriter", () => {
  it("types the words out and announces all of them once", async () => {
    reduced(false);
    vi.useFakeTimers();
    document.body.innerHTML = `<span id="t"></span>`;
    const el = document.getElementById("t")!;
    const stop = mountTypewriter(el, { words: ["Fast", "Calm"], speed: 10, pause: 100 });
    expect(el.querySelector(".mi-visually-hidden")!.textContent).toBe("Fast, Calm");
    await vi.advanceTimersByTimeAsync(45);
    expect(el.querySelector('[data-part="typed"]')!.textContent).toBe("Fast");
    stop();
  });

  it("shows the first word without animating under reduced motion", () => {
    reduced(true);
    document.body.innerHTML = `<span id="t"></span>`;
    const el = document.getElementById("t")!;
    mountTypewriter(el, { words: ["Fast", "Calm"] });
    expect(el.querySelector('[data-part="typed"]')!.textContent).toBe("Fast");
  });
});

describe("dynamic text", () => {
  it("reserves the width of the longest word", () => {
    reduced(true);
    document.body.innerHTML = `<span id="d" data-words="tiny|enormous|mid"></span>`;
    const el = document.getElementById("d")!;
    mountDynamicText(el);
    expect(el.querySelector('[data-part="sizer"]')!.textContent).toBe("enormous");
    expect(el.querySelector('[data-part="word"]')!.textContent).toBe("tiny");
  });
});
