import { forwardRef, useCallback, useRef, useState, type AnchorHTMLAttributes, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cx } from "@mitena-ui/core";

/* ------------------------------------------------------------------ Columns */

export interface ColumnsProps extends HTMLAttributes<HTMLDivElement> {
  cols?: 2 | 3 | 4;
  /** Weighted two-column split. Wins over `cols`. */
  split?: "1-2" | "2-1" | "1-3";
  gap?: 2 | 4 | 6 | 8;
  align?: "start" | "center";
  /** Draw a rule between columns. */
  divided?: boolean;
  /** Keep the columns side by side on small screens. */
  nowrap?: boolean;
}

/** Equal or weighted columns that stack on small screens. */
export function Columns({ cols = 2, split, gap, align, divided, nowrap, className, ...rest }: ColumnsProps) {
  return (
    <div
      className={cx("mi-columns", className)}
      data-cols={split ? undefined : cols === 2 ? undefined : cols}
      data-split={split}
      data-gap={gap === 6 ? undefined : gap}
      data-align={align === "center" ? "center" : undefined}
      data-divided={divided || undefined}
      data-nowrap={nowrap || undefined}
      {...rest}
    />
  );
}

/* ------------------------------------------------------------------ Splitter */

export interface SplitterProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "onChange"> {
  /** First pane size in percent. */
  defaultSize?: number;
  size?: number;
  onSizeChange?: (size: number) => void;
  min?: number;
  max?: number;
  orientation?: "horizontal" | "vertical";
  /** Accessible name of the separator, e.g. "Resize sidebar". */
  label?: string;
  children: [ReactNode, ReactNode];
}

/** Two resizable panes. The handle is a focusable `role="separator"`: drag it, or use the arrow keys, Home and End. */
export function Splitter({ defaultSize = 50, size: controlled, onSizeChange, min = 15, max = 85, orientation = "horizontal", label = "Resize panes", className, style, children, ...rest }: SplitterProps) {
  const [inner, setInner] = useState(defaultSize);
  const size = controlled ?? inner;
  const root = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const vertical = orientation === "vertical";

  const set = useCallback(
    (next: number) => {
      const clamped = Math.round(Math.min(max, Math.max(min, next)) * 10) / 10;
      setInner(clamped);
      onSizeChange?.(clamped);
    },
    [min, max, onSizeChange],
  );

  const fromPointer = (event: PointerEvent<HTMLElement>) => {
    const box = root.current!.getBoundingClientRect();
    if (vertical) return ((event.clientY - box.top) / box.height) * 100;
    const rtl = getComputedStyle(root.current!).direction === "rtl";
    return ((rtl ? box.right - event.clientX : event.clientX - box.left) / box.width) * 100;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const step = event.shiftKey ? 10 : 2;
    const keys: Record<string, number> = vertical ? { ArrowUp: -step, ArrowDown: step } : { ArrowLeft: rtl ? step : -step, ArrowRight: rtl ? -step : step };
    if (event.key in keys) set(size + keys[event.key]!);
    else if (event.key === "Home") set(min);
    else if (event.key === "End") set(max);
    else return;
    event.preventDefault();
  };

  return (
    <div ref={root} className={cx("mi-splitter", className)} data-orientation={vertical ? "vertical" : undefined} style={{ "--mi-split": `${size}%`, ...style } as CSSProperties} {...rest}>
      <div data-part="pane">{children[0]}</div>
      <div
        data-part="handle"
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-orientation={vertical ? "horizontal" : "vertical"}
        aria-valuenow={size}
        aria-valuemin={min}
        aria-valuemax={max}
        data-dragging={dragging || undefined}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
        }}
        onPointerMove={(event) => dragging && set(fromPointer(event))}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onDoubleClick={() => set(defaultSize)}
      />
      <div data-part="pane">{children[1]}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ Typography */

export interface ProseProps extends HTMLAttributes<HTMLElement> {
  size?: "sm" | "md" | "lg";
  as?: "div" | "article" | "section";
}

/** Styles plain HTML content (Markdown output, CMS rich text) with the theme's type scale. */
export function Prose({ size = "md", as: Tag = "div", className, ...rest }: ProseProps) {
  return <Tag className={cx("mi-prose", className)} data-size={size === "md" ? undefined : size} {...rest} />;
}

/* ------------------------------------------------------------------ Images */

export interface FigureProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  src: string;
  /** Required: describe the image, or pass "" for decorative images. */
  alt: string;
  caption?: ReactNode;
  captionPlacement?: "below" | "overlay";
  ratio?: "1/1" | "4/3" | "16/9" | "21/9";
  shape?: "rounded" | "square" | "circle";
  frame?: boolean;
  zoom?: boolean;
  width?: number;
  height?: number;
  loading?: "lazy" | "eager";
  /** Extra sources for art direction or modern formats. */
  sources?: { srcSet: string; type?: string; media?: string }[];
}

/** A responsive image with optional caption, aspect ratio, frame and hover zoom. Lazy-loads by default. */
export function Figure({ src, alt, caption, captionPlacement = "below", ratio, shape = "rounded", frame, zoom, width, height, loading = "lazy", sources, className, ...rest }: FigureProps) {
  const img = <img src={src} alt={alt} width={width} height={height} loading={loading} decoding="async" />;
  return (
    <figure
      className={cx("mi-figure", className)}
      data-ratio={ratio}
      data-shape={shape === "rounded" ? undefined : shape}
      data-frame={frame || undefined}
      data-zoom={zoom || undefined}
      data-caption={caption && captionPlacement === "overlay" ? "overlay" : undefined}
      {...rest}
    >
      {sources?.length ? (
        <picture>
          {sources.map((s) => (
            <source key={s.srcSet} srcSet={s.srcSet} type={s.type} media={s.media} />
          ))}
          {img}
        </picture>
      ) : (
        img
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/* ------------------------------------------------------------------ Links */

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: "default" | "subtle" | "plain" | "muted";
  /** Opens in a new tab with rel="noopener noreferrer" and an announced hint. */
  external?: boolean;
  /** Trailing arrow for calls to action. */
  arrow?: boolean;
  disabled?: boolean;
  messages?: { newTab?: string };
}

export function Link({ variant = "default", external, arrow, disabled, messages, className, children, href, target, rel, ...rest }: LinkProps) {
  return (
    <a
      className={cx("mi-link", className)}
      data-variant={variant === "default" ? undefined : variant}
      href={disabled ? undefined : href}
      aria-disabled={disabled || undefined}
      target={external ? "_blank" : target}
      rel={external ? "noopener noreferrer" : rel}
      {...rest}
    >
      {children}
      {external && (
        <>
          <svg data-part="icon" data-kind="external" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M6.5 3.5h-3v9h9v-3M9 3h4v4M13 3 7.5 8.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="mi-visually-hidden"> ({messages?.newTab ?? "opens in a new tab"})</span>
        </>
      )}
      {arrow && !external && (
        <svg data-part="icon" data-kind="arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </a>
  );
}

/* ------------------------------------------------------------------ Divider */

export interface DividerProps extends HTMLAttributes<HTMLElement> {
  label?: ReactNode;
  labelPosition?: "center" | "start" | "end";
  orientation?: "horizontal" | "vertical";
  variant?: "solid" | "dashed";
}

export function Divider({ label, labelPosition = "center", orientation = "horizontal", variant = "solid", className, ...rest }: DividerProps) {
  const dashed = variant === "dashed" ? "dashed" : undefined;
  if (orientation === "vertical") return <span role="separator" aria-orientation="vertical" className={cx("mi-divider", className)} data-orientation="vertical" data-variant={dashed} {...rest} />;
  if (!label) return <hr className={cx("mi-divider", className)} data-variant={dashed} {...rest} />;
  return (
    <div role="separator" className={cx("mi-divider", className)} data-label={labelPosition} data-variant={dashed} {...rest}>
      {label}
    </div>
  );
}

/* ------------------------------------------------------------------ Kbd */

export function Kbd({ size, className, ...rest }: HTMLAttributes<HTMLElement> & { size?: "md" | "lg" }) {
  return <kbd className={cx("mi-kbd", className)} data-size={size === "lg" ? "lg" : undefined} {...rest} />;
}

/** A shortcut such as ["⌘", "K"], rendered as nested <kbd> elements with a readable label. */
export function KbdCombo({ keys, label, className, ...rest }: HTMLAttributes<HTMLElement> & { keys: string[]; label?: string }) {
  return (
    <kbd className={cx("mi-kbd-combo", className)} aria-label={label} {...rest}>
      {keys.map((k, i) => (
        <span key={`${k}${i}`} style={{ display: "contents" }}>
          {i > 0 && <span data-part="plus" aria-hidden="true">+</span>}
          <kbd className="mi-kbd">{k}</kbd>
        </span>
      ))}
    </kbd>
  );
}

/* ------------------------------------------------------------------ Scroll area */

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name; makes the region focusable so keyboard users can scroll it. */
  label?: string;
  scrollbar?: "thin" | "brand" | "hidden";
  axis?: "x" | "y" | "both";
  /** Fade the top and bottom edges. */
  fade?: boolean;
  maxHeight?: CSSProperties["maxHeight"];
}

export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea({ label, scrollbar = "thin", axis = "both", fade, maxHeight, className, style, ...rest }, ref) {
  return (
    <div
      ref={ref}
      className={cx("mi-scroll", className)}
      data-scrollbar={scrollbar === "thin" ? undefined : scrollbar}
      data-axis={axis === "both" ? undefined : axis}
      data-fade={fade || undefined}
      role={label ? "region" : undefined}
      aria-label={label}
      tabIndex={label ? 0 : undefined}
      style={{ maxHeight, ...style }}
      {...rest}
    />
  );
});
