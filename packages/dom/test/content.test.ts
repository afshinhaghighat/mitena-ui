import { afterEach, describe, expect, it } from "vitest";
import { init } from "../src/index.ts";

afterEach(() => {
  document.body.innerHTML = "";
});

const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));

describe("calendar controller", () => {
  it("renders the month, selects days and follows the keyboard", () => {
    document.body.innerHTML = `<div class="mi-calendar" data-mi-calendar data-value="2026-03-10" data-locale="en-GB" data-max="2026-03-31"></div>`;
    init();
    const el = document.querySelector<HTMLElement>("[data-mi-calendar]")!;
    expect(el.querySelector("[data-part=title]")?.textContent).toBe("March 2026");
    const day = el.querySelector<HTMLButtonElement>('button[data-date="2026-03-10"]')!;
    expect(day.getAttribute("aria-pressed")).toBe("true");
    day.focus();
    key(day, "ArrowRight");
    expect(document.activeElement?.getAttribute("data-date")).toBe("2026-03-11");
    let picked = "";
    el.addEventListener("mi:change", (e) => (picked = (e as CustomEvent).detail.value));
    el.querySelector<HTMLButtonElement>('button[data-date="2026-03-20"]')!.click();
    expect(picked).toBe("2026-03-20");
    expect(el.dataset.value).toBe("2026-03-20");
    expect(el.querySelector<HTMLButtonElement>('button[data-step="1"]')!.disabled).toBe(true);
  });
});

describe("date picker controller", () => {
  it("opens, picks a date, fills the field and closes on Escape", () => {
    document.body.innerHTML = `
      <div class="mi-datepicker" data-mi-datepicker data-locale="en-US" data-value="2026-05-01">
        <div class="mi-input-group"><input class="mi-input" readonly aria-label="Check-in"><button type="button" data-part="toggle" aria-label="Choose date"></button></div>
        <input type="hidden" name="checkin">
        <div data-part="popover" id="pop" role="dialog" hidden><div class="mi-calendar"></div></div>
      </div>`;
    init();
    const toggle = document.querySelector<HTMLButtonElement>("[data-part=toggle]")!;
    const pop = document.getElementById("pop")!;
    const input = document.querySelector<HTMLInputElement>(".mi-input")!;
    expect(input.value).toBe("May 1, 2026");
    toggle.click();
    expect(pop.hidden).toBe(false);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    pop.querySelector<HTMLButtonElement>('button[data-date="2026-05-08"]')!.click();
    expect(document.querySelector<HTMLInputElement>("input[name=checkin]")!.value).toBe("2026-05-08");
    expect(pop.hidden).toBe(true);
    expect(document.activeElement).toBe(toggle);
    toggle.click();
    key(pop, "Escape");
    expect(pop.hidden).toBe(true);
  });
});

describe("carousel controller", () => {
  it("builds dots, labels slides and disables prev at the start", () => {
    document.body.innerHTML = `
      <section class="mi-carousel" data-mi-carousel aria-label="Gallery">
        <div data-part="track" tabindex="0"><div data-part="slide">A</div><div data-part="slide">B</div><div data-part="slide">C</div></div>
        <button data-part="prev">‹</button><button data-part="next">›</button><div data-part="dots"></div>
      </section>`;
    init();
    const slides = document.querySelectorAll("[data-part=slide]");
    expect(slides[1]!.getAttribute("aria-roledescription")).toBe("slide");
    expect(document.querySelectorAll("[data-part=dots] button")).toHaveLength(3);
    expect(document.querySelector<HTMLButtonElement>("[data-part=prev]")!.disabled).toBe(true);
    expect(document.querySelector("[data-part=dots] button")!.getAttribute("aria-current")).toBe("true");
  });
});

describe("splitter controller", () => {
  it("exposes separator values and resizes with the keyboard within limits", () => {
    document.body.innerHTML = `
      <div class="mi-splitter" data-mi-splitter style="--mi-split:40%" data-min="20" data-max="70">
        <div data-part="pane">A</div><div data-part="handle" aria-label="Resize"></div><div data-part="pane">B</div>
      </div>`;
    init();
    const el = document.querySelector<HTMLElement>("[data-mi-splitter]")!;
    const handle = el.querySelector<HTMLElement>("[data-part=handle]")!;
    expect(handle.getAttribute("role")).toBe("separator");
    expect(handle.getAttribute("aria-valuenow")).toBe("40");
    key(handle, "ArrowRight");
    expect(el.style.getPropertyValue("--mi-split")).toBe("42%");
    key(handle, "End");
    expect(handle.getAttribute("aria-valuenow")).toBe("70");
    key(handle, "Home");
    expect(handle.getAttribute("aria-valuenow")).toBe("20");
  });
});

describe("scrollspy and mega menu controllers", () => {
  it("marks the link for the section past the offset", () => {
    document.body.innerHTML = `
      <nav data-mi-scrollspy data-offset="96"><ul><li><a href="#a">A</a></li><li><a href="#b">B</a></li></ul></nav>
      <section id="a"></section><section id="b"></section>`;
    document.getElementById("a")!.getBoundingClientRect = () => ({ top: -300 }) as DOMRect;
    document.getElementById("b")!.getBoundingClientRect = () => ({ top: 20 }) as DOMRect;
    init();
    expect(document.querySelector('a[href="#b"]')!.getAttribute("aria-current")).toBe("location");
    expect(document.querySelector('a[href="#a"]')!.hasAttribute("aria-current")).toBe(false);
  });

  it("opens one panel at a time and closes on Escape", () => {
    document.body.innerHTML = `
      <nav data-mi-megamenu>
        <div data-part="item"><button data-part="trigger" aria-controls="p1">One</button><div id="p1" data-part="panel"><a href="#x">X</a></div></div>
        <div data-part="item"><button data-part="trigger" aria-controls="p2">Two</button><div id="p2" data-part="panel"><a href="#y">Y</a></div></div>
      </nav>`;
    init();
    const [one, two] = document.querySelectorAll<HTMLButtonElement>("[data-part=trigger]");
    expect(document.getElementById("p1")!.hidden).toBe(true);
    one!.click();
    expect(one!.getAttribute("aria-expanded")).toBe("true");
    two!.click();
    expect(document.getElementById("p1")!.hidden).toBe(true);
    expect(document.getElementById("p2")!.hidden).toBe(false);
    key(document.querySelector('a[href="#y"]')!, "Escape");
    expect(two!.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(two);
  });
});
