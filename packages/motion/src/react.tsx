"use client";
import { Fragment, createElement, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useReducedMotion, type AnimationPlaybackControls } from "motion/react";
import { cx } from "@mitena-ui/core";
import { graphemes, isSpace, words } from "./text.ts";

type Tag = "span" | "p" | "h1" | "h2" | "h3" | "h4" | "div" | "strong" | "em";

interface BaseProps {
  /** The text to animate. */
  children: string;
  /** Element to render. Default `span`. */
  as?: Tag;
  className?: string;
  style?: CSSProperties;
}

const ease = [0.22, 1, 0.36, 1] as const;

function Shell({ as = "span", effect, className, style, text, children, extra }: { as?: Tag; effect: string; className?: string; style?: CSSProperties; text?: string; children: ReactNode; extra?: Record<string, string | undefined> }) {
  return createElement(
    as,
    { className: cx("mi-text-effect", className), "data-mi-text-effect": effect, "data-mi-managed": "", style, ...extra },
    text !== undefined && <span className="mi-visually-hidden">{text}</span>,
    children,
  );
}

function Pieces({ text, by, render }: { text: string; by: "char" | "word"; render: (piece: string, index: number) => ReactNode }) {
  const parts = useMemo(() => (by === "char" ? graphemes(text) : words(text)), [text, by]);
  let i = 0;
  return (
    <span data-part="visual" aria-hidden="true">
      {parts.map((p, k) => (isSpace(p) ? p : <Fragment key={k}>{render(p, i++)}</Fragment>))}
    </span>
  );
}

/* ------------------------------------------------------------------ Blur */

export interface BlurTextProps extends BaseProps {
  by?: "word" | "char";
  /** Seconds between pieces. Default 0.08. */
  stagger?: number;
}

/** Words sharpen out of a blur as they scroll into view. */
export function BlurText({ children, by = "word", stagger = 0.08, ...rest }: BlurTextProps) {
  const reduce = useReducedMotion();
  return (
    <Shell effect="blur" text={children} {...rest}>
      <Pieces
        text={children}
        by={by}
        render={(p, i) => (
          <motion.span
            data-part="piece"
            initial={reduce ? false : { opacity: 0, filter: "blur(10px)", y: "0.3em" }}
            whileInView={{ opacity: 1, filter: "blur(0px)", y: "0em" }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.7, delay: i * stagger, ease }}
          >
            {p}
          </motion.span>
        )}
      />
    </Shell>
  );
}

/* ----------------------------------------------------------------- Split */

export interface SplitTextProps extends BaseProps {
  stagger?: number;
}

/** Letters rise into place one after another when the text comes into view. */
export function SplitText({ children, stagger = 0.03, ...rest }: SplitTextProps) {
  const reduce = useReducedMotion();
  return (
    <Shell effect="split" text={children} {...rest}>
      <Pieces
        text={children}
        by="char"
        render={(p, i) => (
          <motion.span
            data-part="piece"
            initial={reduce ? false : { opacity: 0, y: "0.6em", rotate: 6 }}
            whileInView={{ opacity: 1, y: "0em", rotate: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ type: "spring", stiffness: 380, damping: 26, delay: i * stagger }}
          >
            {p}
          </motion.span>
        )}
      />
    </Shell>
  );
}

/* ------------------------------------------------------------------ Wavy */

export interface WavyTextProps extends BaseProps {
  /** Wave height in em. Default 0.25. */
  height?: number;
  /** Seconds per wave. Default 1.4. */
  duration?: number;
}

/** Letters bob in a continuous wave. */
export function WavyText({ children, height = 0.25, duration = 1.4, ...rest }: WavyTextProps) {
  const reduce = useReducedMotion();
  const count = Math.max(graphemes(children).length, 8);
  return (
    <Shell effect="wavy" text={children} {...rest}>
      <Pieces
        text={children}
        by="char"
        render={(p, i) => (
          <motion.span
            data-part="piece"
            animate={reduce ? undefined : { y: ["0em", `-${height}em`, "0em"] }}
            transition={{ duration, repeat: Infinity, ease: "easeInOut", delay: (i * duration) / count }}
          >
            {p}
          </motion.span>
        )}
      />
    </Shell>
  );
}

/* -------------------------------------------------------------- Circular */

export interface CircularTextProps extends BaseProps {
  /** Seconds per turn. Default 18. */
  duration?: number;
  /** Ring diameter, e.g. "9rem". */
  size?: string;
  /** Content in the middle of the ring, such as an icon or logo. */
  center?: ReactNode;
}

/** Text set around a ring that turns slowly and slows down on hover. */
export function CircularText({ children, duration = 18, size, center, style, ...rest }: CircularTextProps) {
  const reduce = useReducedMotion();
  const ring = useRef<HTMLSpanElement>(null);
  const spin = useRef<AnimationPlaybackControls | null>(null);
  const chars = useMemo(() => graphemes(children), [children]);
  useEffect(() => {
    if (reduce || !ring.current) return;
    spin.current = animate(ring.current, { rotate: [0, 360] }, { duration, repeat: Infinity, ease: "linear" });
    return () => spin.current?.stop();
  }, [duration, reduce]);
  const setSpeed = (speed: number) => {
    if (spin.current) spin.current.speed = speed;
  };
  return (
    <Shell effect="circular" text={children} style={{ ...style, ...(size ? ({ "--mi-circular-size": size } as CSSProperties) : {}) }} {...rest}>
      <span ref={ring} data-part="visual" aria-hidden="true" onPointerEnter={() => setSpeed(0.25)} onPointerLeave={() => setSpeed(1)}>
        {chars.map((c, i) => (
          <span key={i} data-part="piece" style={{ "--_angle": `${(360 / chars.length) * i}deg` } as CSSProperties}>
            {c}
          </span>
        ))}
      </span>
      {center != null && <span data-part="center">{center}</span>}
    </Shell>
  );
}

/* --------------------------------------------------------------- Dynamic */

export interface DynamicTextProps extends Omit<BaseProps, "children"> {
  words: string[];
  /** Seconds each word stays. Default 2.4. */
  interval?: number;
}

/** Cycles through words in place with a soft lift and blur. */
export function DynamicText({ words: list, interval = 2.4, ...rest }: DynamicTextProps) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce || list.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % list.length), interval * 1000);
    return () => clearInterval(t);
  }, [reduce, list.length, interval]);
  const longest = list.reduce((a, b) => (b.length > a.length ? b : a), "");
  return (
    <Shell effect="dynamic" text={list.join(", ")} {...rest}>
      <span data-part="sizer" aria-hidden="true">{longest}</span>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={list[i]}
          data-part="word"
          aria-hidden="true"
          initial={{ opacity: 0, filter: "blur(6px)", y: "0.4em" }}
          animate={{ opacity: 1, filter: "blur(0px)", y: "0em" }}
          exit={{ opacity: 0, filter: "blur(6px)", y: "-0.4em" }}
          transition={{ duration: 0.3, ease }}
        >
          {list[i]}
        </motion.span>
      </AnimatePresence>
    </Shell>
  );
}

/* ------------------------------------------------------------ Typewriter */

export interface TypewriterProps extends Omit<BaseProps, "children"> {
  words: string[];
  /** Milliseconds per character. Default 55. */
  speed?: number;
  /** Milliseconds a finished word stays. Default 1400. */
  pause?: number;
  /** Start over after the last word. Default true. */
  loop?: boolean;
}

/** Types each word, pauses, deletes it and moves on, with a blinking caret. */
export function Typewriter({ words: list, speed = 55, pause = 1400, loop = true, ...rest }: TypewriterProps) {
  const reduce = useReducedMotion();
  const [state, setState] = useState({ word: 0, length: 0, deleting: false });
  const listKey = list.join("\u0000");
  // Under reduced motion show the first word whole, after hydration so server and client agree.
  useEffect(() => {
    if (reduce) setState({ word: 0, length: graphemes(list[0] ?? "").length, deleting: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, listKey]);
  useEffect(() => {
    if (reduce || list.length === 0) return;
    const chars = graphemes(list[state.word]!);
    let delay = state.deleting ? speed / 2 : speed;
    let next = state;
    if (!state.deleting && state.length < chars.length) next = { ...state, length: state.length + 1 };
    else if (!state.deleting) {
      if (!loop && state.word === list.length - 1) return;
      delay = pause;
      next = { ...state, deleting: true };
    } else if (state.length > 0) next = { ...state, length: state.length - 1 };
    else {
      delay = speed * 4;
      next = { word: (state.word + 1) % list.length, length: 0, deleting: false };
    }
    const t = setTimeout(() => setState(next), delay);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, reduce, listKey, speed, pause, loop]);
  const shown = graphemes(list[state.word] ?? "").slice(0, state.length).join("");
  return (
    <Shell effect="typewriter" text={list.join(", ")} {...rest}>
      <span data-part="typed" aria-hidden="true">{shown}</span>
      <span data-part="caret" aria-hidden="true" />
    </Shell>
  );
}

/* ------------------------------------------------------- CSS-only effects */

/** Hovering a word keeps it sharp and softly blurs the others. */
export function FocusText({ children, ...rest }: BaseProps) {
  return (
    <Shell effect="focus" text={children} {...rest}>
      <Pieces text={children} by="word" render={(p) => <span data-part="piece">{p}</span>} />
    </Shell>
  );
}

export interface GlitchTextProps extends BaseProps {
  /** Glitch on hover (default) or all the time. */
  trigger?: "hover" | "always";
}

/** Color-split slices jitter over the text. */
export function GlitchText({ children, trigger = "hover", ...rest }: GlitchTextProps) {
  return (
    <Shell effect="glitch" extra={{ "data-text": children, "data-trigger": trigger === "always" ? "always" : undefined }} {...rest}>
      {children}
    </Shell>
  );
}

/** A brand gradient that drifts across the letters. */
export function GradientText({ children, ...rest }: BaseProps) {
  return <Shell effect="gradient" {...rest}>{children}</Shell>;
}

/** A band of light sweeps across muted text, for loading or "thinking" states. */
export function ShimmerText({ children, ...rest }: BaseProps) {
  return <Shell effect="shimmer" {...rest}>{children}</Shell>;
}
