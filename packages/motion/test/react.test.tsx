import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { BlurText, CircularText, DynamicText, GlitchText, Typewriter } from "../src/react.tsx";

class IO {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}
vi.stubGlobal("IntersectionObserver", IO);

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.stubGlobal("IntersectionObserver", IO);
});

describe("React text effects", () => {
  it("renders readable text plus hidden animated pieces", () => {
    const { container } = render(<BlurText as="h2">Ship calm software</BlurText>);
    const h2 = container.querySelector("h2")!;
    expect(h2.className).toBe("mi-text-effect");
    expect(h2.dataset.miTextEffect).toBe("blur");
    expect(h2.hasAttribute("data-mi-managed")).toBe(true);
    expect(h2.querySelector(".mi-visually-hidden")!.textContent).toBe("Ship calm software");
    expect(h2.querySelectorAll('[aria-hidden="true"] [data-part="piece"]')).toHaveLength(3);
  });

  it("lays out circular text and a center slot", () => {
    const { container } = render(<CircularText center={<b>M</b>} size="8rem">ABC</CircularText>);
    expect(container.querySelectorAll('[data-part="piece"]')).toHaveLength(3);
    expect(container.querySelector('[data-part="center"]')!.textContent).toBe("M");
    expect((container.firstChild as HTMLElement).style.getPropertyValue("--mi-circular-size")).toBe("8rem");
  });

  it("types with a caret and exposes every word to assistive tech", async () => {
    vi.useFakeTimers();
    const { container } = render(<Typewriter words={["One", "Two"]} speed={10} />);
    expect(container.querySelector(".mi-visually-hidden")!.textContent).toBe("One, Two");
    for (let i = 0; i < 4; i++) {
      await act(async () => {
        await vi.advanceTimersByTimeAsync(10);
      });
    }
    expect(container.querySelector('[data-part="typed"]')!.textContent).toBe("One");
    expect(container.querySelector('[data-part="caret"]')).not.toBeNull();
  });

  it("sizes dynamic text to the longest word and passes glitch text to the layers", () => {
    const { container } = render(
      <>
        <DynamicText words={["a", "longest", "mid"]} />
        <GlitchText trigger="always">Error 404</GlitchText>
      </>,
    );
    expect(container.querySelector('[data-part="sizer"]')!.textContent).toBe("longest");
    const glitch = container.querySelector('[data-mi-text-effect="glitch"]') as HTMLElement;
    expect(glitch.dataset.text).toBe("Error 404");
    expect(glitch.dataset.trigger).toBe("always");
  });
});
