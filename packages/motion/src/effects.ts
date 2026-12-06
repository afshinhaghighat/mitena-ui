import { animate, inView, stagger, type AnimationPlaybackControls } from "motion";
import { graphemes, isSpace, prefersReducedMotion, words } from "./text.ts";

export type TextEffect = "blur" | "circular" | "dynamic" | "focus" | "glitch" | "gradient" | "shimmer" | "split" | "typewriter" | "wavy";

type Destroy = () => void;
const noop: Destroy = () => {};

/**
 * Replaces an element's text with animated pieces. The full text stays in a
 * visually hidden copy for assistive tech, and the pieces are hidden from it.
 */
function splitInto(el: HTMLElement, by: "char" | "word"): HTMLElement[] {
  const text = el.dataset.text ?? el.textContent ?? "";
  el.dataset.text = text;
  el.textContent = "";
  const sr = document.createElement("span");
  sr.className = "mi-visually-hidden";
  sr.textContent = text;
  const visual = document.createElement("span");
  visual.setAttribute("aria-hidden", "true");
  visual.dataset.part = "visual";
  const pieces: HTMLElement[] = [];
  for (const piece of by === "char" ? graphemes(text) : words(text)) {
    if (isSpace(piece)) {
      visual.append(piece);
      continue;
    }
    const span = document.createElement("span");
    span.dataset.part = "piece";
    span.textContent = piece;
    visual.append(span);
    pieces.push(span);
  }
  el.append(sr, visual);
  return pieces;
}

const num = (v: string | undefined, fallback: number) => (v !== undefined && v !== "" && !Number.isNaN(Number(v)) ? Number(v) : fallback);

/** Words sharpen out of a blur as the element scrolls into view. */
export function mountBlurText(el: HTMLElement, opts: { by?: "char" | "word"; delay?: number; once?: boolean } = {}): Destroy {
  const pieces = splitInto(el, opts.by ?? (el.dataset.by as "char" | "word") ?? "word");
  if (prefersReducedMotion()) return noop;
  pieces.forEach((p) => Object.assign(p.style, { opacity: "0", filter: "blur(10px)", transform: "translateY(0.3em)" }));
  return inView(el, () => {
    animate(pieces, { opacity: 1, filter: "blur(0px)", transform: "translateY(0em)" }, { duration: 0.7, delay: stagger(opts.delay ?? num(el.dataset.stagger, 0.08)), ease: [0.22, 1, 0.36, 1] });
  }, { amount: 0.4 });
}

/** Letters rise into place one after another when the element comes into view. */
export function mountSplitText(el: HTMLElement, opts: { delay?: number } = {}): Destroy {
  const pieces = splitInto(el, "char");
  if (prefersReducedMotion()) return noop;
  pieces.forEach((p) => Object.assign(p.style, { opacity: "0", transform: "translateY(0.6em) rotate(6deg)" }));
  return inView(el, () => {
    animate(pieces, { opacity: 1, transform: "translateY(0em) rotate(0deg)" }, { type: "spring", stiffness: 380, damping: 26, delay: stagger(opts.delay ?? num(el.dataset.stagger, 0.03)) });
  }, { amount: 0.4 });
}

/** Letters bob up and down in a continuous wave. */
export function mountWavyText(el: HTMLElement, opts: { height?: number; duration?: number } = {}): Destroy {
  const pieces = splitInto(el, "char");
  if (prefersReducedMotion()) return noop;
  const height = opts.height ?? num(el.dataset.height, 0.25);
  const duration = opts.duration ?? num(el.dataset.duration, 1.4);
  const controls = animate(pieces, { transform: ["translateY(0em)", `translateY(-${height}em)`, "translateY(0em)"] }, { duration, repeat: Infinity, ease: "easeInOut", delay: stagger(duration / Math.max(pieces.length, 8)) });
  return () => controls.stop();
}

/** Text set around a circle that turns slowly, slowing down on hover. */
export function mountCircularText(el: HTMLElement, opts: { duration?: number } = {}): Destroy {
  const center = el.querySelector<HTMLElement>(':scope > [data-part="center"]');
  center?.remove();
  const text = el.dataset.text ?? el.textContent?.trim() ?? "";
  el.dataset.text = text;
  el.textContent = "";
  const sr = Object.assign(document.createElement("span"), { className: "mi-visually-hidden", textContent: text });
  const visual = document.createElement("span");
  visual.dataset.part = "visual";
  visual.setAttribute("aria-hidden", "true");
  const chars = graphemes(text);
  chars.forEach((c, i) => {
    const span = document.createElement("span");
    span.dataset.part = "piece";
    span.textContent = c;
    span.style.setProperty("--_angle", `${(360 / chars.length) * i}deg`);
    visual.append(span);
  });
  el.append(sr, visual);
  if (center) el.append(center);
  if (prefersReducedMotion()) return noop;
  const duration = opts.duration ?? num(el.dataset.duration, 18);
  const spin: AnimationPlaybackControls = animate(visual, { rotate: [0, 360] }, { duration, repeat: Infinity, ease: "linear" });
  const slow = () => (spin.speed = 0.25);
  const fast = () => (spin.speed = 1);
  el.addEventListener("pointerenter", slow);
  el.addEventListener("pointerleave", fast);
  return () => {
    spin.stop();
    el.removeEventListener("pointerenter", slow);
    el.removeEventListener("pointerleave", fast);
  };
}

/** Cycles through a list of words in place with a soft lift and blur. */
export function mountDynamicText(el: HTMLElement, opts: { words?: string[]; interval?: number } = {}): Destroy {
  const list = opts.words ?? (el.dataset.words ?? "").split("|").map((w) => w.trim()).filter(Boolean);
  if (list.length < 2) return noop;
  const interval = opts.interval ?? num(el.dataset.interval, 2.4);
  el.textContent = "";
  const sr = Object.assign(document.createElement("span"), { className: "mi-visually-hidden", textContent: list.join(", ") });
  const word = document.createElement("span");
  word.dataset.part = "word";
  word.setAttribute("aria-hidden", "true");
  word.textContent = list[0]!;
  // Reserve the width of the longest word so the line does not jump.
  const sizer = Object.assign(document.createElement("span"), { textContent: list.reduce((a, b) => (b.length > a.length ? b : a)) });
  sizer.dataset.part = "sizer";
  sizer.setAttribute("aria-hidden", "true");
  el.append(sr, sizer, word);
  if (prefersReducedMotion()) return noop;
  let i = 0;
  let stopped = false;
  const timer = setInterval(async () => {
    i = (i + 1) % list.length;
    await animate(word, { opacity: 0, filter: "blur(6px)", transform: "translateY(-0.4em)" }, { duration: 0.25 }).finished;
    if (stopped) return;
    word.textContent = list[i]!;
    word.style.transform = "translateY(0.4em)";
    animate(word, { opacity: 1, filter: "blur(0px)", transform: "translateY(0em)" }, { duration: 0.35, ease: [0.22, 1, 0.36, 1] });
  }, interval * 1000);
  return () => {
    stopped = true;
    clearInterval(timer);
  };
}

/** Types each word, pauses, deletes it and moves on, with a blinking caret. */
export function mountTypewriter(el: HTMLElement, opts: { words?: string[]; speed?: number; pause?: number; loop?: boolean } = {}): Destroy {
  const list = opts.words ?? (el.dataset.words ?? el.textContent ?? "").split("|").map((w) => w.trim()).filter(Boolean);
  const speed = opts.speed ?? num(el.dataset.speed, 55);
  const pause = opts.pause ?? num(el.dataset.pause, 1400);
  const loop = opts.loop ?? el.dataset.loop !== "false";
  el.textContent = "";
  const sr = Object.assign(document.createElement("span"), { className: "mi-visually-hidden", textContent: list.join(", ") });
  const typed = document.createElement("span");
  typed.dataset.part = "typed";
  typed.setAttribute("aria-hidden", "true");
  const caret = document.createElement("span");
  caret.dataset.part = "caret";
  caret.setAttribute("aria-hidden", "true");
  el.append(sr, typed, caret);
  if (prefersReducedMotion() || list.length === 0) {
    typed.textContent = list[0] ?? "";
    return noop;
  }
  let stopped = false;
  let timer: ReturnType<typeof setTimeout>;
  const wait = (ms: number) => new Promise<void>((r) => (timer = setTimeout(r, ms)));
  (async () => {
    for (let w = 0; !stopped; w = (w + 1) % list.length) {
      const chars = graphemes(list[w]!);
      for (let c = 1; c <= chars.length && !stopped; c++) {
        typed.textContent = chars.slice(0, c).join("");
        await wait(speed);
      }
      if (!loop && w === list.length - 1) break;
      await wait(pause);
      for (let c = chars.length - 1; c >= 0 && !stopped; c--) {
        typed.textContent = chars.slice(0, c).join("");
        await wait(speed / 2);
      }
      await wait(speed * 4);
    }
  })();
  return () => {
    stopped = true;
    clearTimeout(timer);
  };
}

/** Hovering a word keeps it sharp and softly blurs the rest. Pure CSS once split. */
export function mountFocusText(el: HTMLElement): Destroy {
  splitInto(el, "word");
  return noop;
}

/** Glitch, gradient and shimmer are pure CSS; this only records the text for the glitch layers. */
export function mountCssEffect(el: HTMLElement): Destroy {
  el.dataset.text ??= el.textContent?.trim() ?? "";
  return noop;
}

const MOUNT: Record<TextEffect, (el: HTMLElement) => Destroy> = {
  blur: (el) => mountBlurText(el),
  split: (el) => mountSplitText(el),
  wavy: (el) => mountWavyText(el),
  circular: (el) => mountCircularText(el),
  dynamic: (el) => mountDynamicText(el),
  typewriter: (el) => mountTypewriter(el),
  focus: mountFocusText,
  glitch: mountCssEffect,
  gradient: mountCssEffect,
  shimmer: mountCssEffect,
};

const bound = new WeakMap<Element, Destroy>();

/**
 * Starts every `[data-mi-text-effect]` under `root`. Safe to call again after
 * an HTMX swap or view transition; returns a function that stops them all.
 */
export function initTextEffects(root: ParentNode = document): Destroy {
  const stops: Destroy[] = [];
  root.querySelectorAll<HTMLElement>("[data-mi-text-effect]").forEach((el) => {
    // React components render the same markup but animate themselves.
    if (bound.has(el) || el.hasAttribute("data-mi-managed")) return;
    const kind = el.dataset.miTextEffect as TextEffect;
    const mount = MOUNT[kind];
    if (!mount) return;
    const stop = mount(el);
    bound.set(el, stop);
    stops.push(() => {
      stop();
      bound.delete(el);
    });
  });
  return () => stops.forEach((s) => s());
}
