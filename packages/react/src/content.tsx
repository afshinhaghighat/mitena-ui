import {
  Children,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type LiHTMLAttributes,
  type ReactNode,
} from "react";
import { addMonths, calendarKey, cx, isWithin, monthMatrix, parseISODate, todayISO, type ISODate } from "@mitena-ui/core";
import { Avatar, Progress } from "./display.tsx";

type Tone = "action" | "accent" | "success" | "warning" | "danger" | "info" | "neutral";

/* ------------------------------------------------------------------ Avatar group */

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  people: { name: string; src?: string }[];
  /** Show at most this many avatars, then a "+N" chip. */
  max?: number;
  size?: "sm" | "md" | "lg";
  /** Accessible name for the whole group, e.g. "Project members". */
  label?: string;
}

export function AvatarGroup({ people, max = 4, size = "md", label, className, ...rest }: AvatarGroupProps) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <div role="group" aria-label={label} className={cx("mi-avatar-group", className)} data-size={size} {...rest}>
      {shown.map((p) => (
        <Avatar key={p.name} name={p.name} src={p.src} size={size} />
      ))}
      {extra > 0 && (
        <span className="mi-avatar" data-size={size} data-part="more" role="img" aria-label={`${extra} more`}>
          <span aria-hidden="true">+{extra}</span>
        </span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ Blockquote */

export interface BlockquoteProps extends HTMLAttributes<HTMLElement> {
  author?: ReactNode;
  /** Shown after the author, e.g. "CTO, Northwind". */
  byline?: ReactNode;
  /** Image URL, or true for initials from `author` when it is a string. */
  avatar?: string | boolean;
  cite?: string;
  variant?: "default" | "accent" | "card";
}

export function Blockquote({ author, byline, avatar, cite, variant = "default", className, children, ...rest }: BlockquoteProps) {
  return (
    <figure className={cx("mi-blockquote", className)} data-variant={variant === "default" ? undefined : variant} {...rest}>
      <blockquote cite={cite}>{typeof children === "string" ? <p>{children}</p> : children}</blockquote>
      {author && (
        <figcaption>
          {avatar && typeof author === "string" && <Avatar name={author} src={typeof avatar === "string" ? avatar : undefined} size="sm" />}
          <span>
            <strong>{author}</strong>
            {byline && <> · {byline}</>}
          </span>
        </figcaption>
      )}
    </figure>
  );
}

/* ------------------------------------------------------------------ Chat bubbles */

export function Chat({ className, ...rest }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={cx("mi-chat", className)} {...rest} />;
}

export interface ChatMessageProps extends LiHTMLAttributes<HTMLLIElement> {
  name: string;
  avatar?: string;
  /** `end` for the current user's messages (right in LTR, left in RTL). */
  side?: "start" | "end";
  time?: ReactNode;
  /** Shows the animated typing dots instead of children. */
  typing?: boolean;
  hideAvatar?: boolean;
}

export function ChatMessage({ name, avatar, side = "start", time, typing, hideAvatar, children, ...rest }: ChatMessageProps) {
  return (
    <li data-side={side} {...rest}>
      {!hideAvatar && <Avatar name={name} src={avatar} size="sm" />}
      <div data-part="content">
        <div data-part="bubble">
          {typing ? (
            <span data-part="typing" role="status" aria-label={`${name} is typing`}>
              <i />
              <i />
              <i />
            </span>
          ) : (
            children
          )}
        </div>
        {time && <span data-part="meta">{time}</span>}
      </div>
    </li>
  );
}

/* ------------------------------------------------------------------ Carousel */

const Chevron = ({ back }: { back?: boolean }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d={back ? "M12.5 4.5 7 10l5.5 5.5" : "M7.5 4.5 13 10l-5.5 5.5"} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export interface CarouselProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  /** Accessible name, e.g. "Featured products". */
  label: string;
  /** Slides visible at once. */
  perView?: number;
  dots?: boolean;
  arrows?: boolean;
  onChange?: (index: number) => void;
  messages?: { previous?: string; next?: string; slide?: (n: number, total: number) => string };
}

/** Scroll-snap carousel: swipe, scroll, arrow keys, buttons and dots all move the same track. */
export function Carousel({ label, perView = 1, dots = true, arrows = true, onChange, messages, className, style, children, ...rest }: CarouselProps) {
  const slides = Children.toArray(children);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const pages = Math.max(1, slides.length - perView + 1);
  const m = { previous: "Previous slide", next: "Next slide", slide: (n: number, t: number) => `Slide ${n} of ${t}`, ...messages };

  const goTo = useCallback((i: number) => {
    const el = track.current;
    const target = el?.children[Math.max(0, Math.min(i, slides.length - 1))] as HTMLElement | undefined;
    if (!el || !target) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    const offset = rtl ? el.getBoundingClientRect().right - target.getBoundingClientRect().right : target.getBoundingClientRect().left - el.getBoundingClientRect().left;
    el.scrollBy({ left: rtl ? -offset : offset, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [slides.length]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const width = (el.children[0] as HTMLElement | undefined)?.offsetWidth ?? 1;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const i = Math.round(Math.abs(el.scrollLeft) / (width + gap || 1));
      setIndex((prev) => (prev === i ? prev : i));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => onChange?.(index), [index]); // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key];
    if (step) {
      event.preventDefault();
      goTo(index + step);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      goTo(event.key === "Home" ? 0 : pages - 1);
    }
  };

  return (
    <section aria-roledescription="carousel" aria-label={label} className={cx("mi-carousel", className)} style={{ "--mi-carousel-per-view": perView, ...style } as CSSProperties} {...rest}>
      <div data-part="track" ref={track} tabIndex={0} onKeyDown={onKeyDown} aria-live="polite">
        {slides.map((slide, i) => (
          <div key={i} data-part="slide" role="group" aria-roledescription="slide" aria-label={m.slide(i + 1, slides.length)}>
            {slide}
          </div>
        ))}
      </div>
      {arrows && (
        <>
          <button type="button" className="mi-icon-button" data-part="prev" aria-label={m.previous} disabled={index <= 0} onClick={() => goTo(index - 1)}>
            <Chevron back />
          </button>
          <button type="button" className="mi-icon-button" data-part="next" aria-label={m.next} disabled={index >= pages - 1} onClick={() => goTo(index + 1)}>
            <Chevron />
          </button>
        </>
      )}
      {dots && pages > 1 && (
        <div data-part="dots">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" aria-label={m.slide(i + 1, pages)} aria-current={i === index ? "true" : undefined} onClick={() => goTo(i)} />
          ))}
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ Collapse */

export interface CollapseProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  /** Trigger text while open, e.g. "Read less". */
  openLabel?: ReactNode;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** A single show/hide region, for "Read more" text and optional form sections. */
export function Collapse({ label, openLabel, defaultOpen = false, open: controlled, onOpenChange, className, children, ...rest }: CollapseProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = controlled ?? inner;
  const id = useId();
  const toggle = () => {
    setInner(!open);
    onOpenChange?.(!open);
  };
  return (
    <div className={cx("mi-collapse", className)} {...rest}>
      <button type="button" data-part="trigger" aria-expanded={open} aria-controls={id} onClick={toggle}>
        {open && openLabel ? openLabel : label}
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id={id} data-part="panel" hidden={!open}>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ List group */

export function ListGroup({ flush, className, ...rest }: HTMLAttributes<HTMLUListElement> & { flush?: boolean }) {
  return <ul className={cx("mi-list-group", className)} data-variant={flush ? "flush" : undefined} {...rest} />;
}

export interface ListGroupItemProps extends Omit<HTMLAttributes<HTMLElement>, "onClick"> {
  href?: string;
  onClick?: () => void;
  current?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  meta?: ReactNode;
}

export function ListGroupItem({ href, onClick, current, disabled, icon, meta, children, ...rest }: ListGroupItemProps) {
  const body = (
    <>
      {icon}
      <span>{children}</span>
      {meta != null && <span data-part="meta">{meta}</span>}
    </>
  );
  return (
    <li>
      {href ? (
        <a href={disabled ? undefined : href} aria-current={current ? "page" : undefined} aria-disabled={disabled || undefined} {...rest}>
          {body}
        </a>
      ) : onClick ? (
        <button type="button" onClick={onClick} disabled={disabled} aria-current={current ? "true" : undefined} {...rest}>
          {body}
        </button>
      ) : (
        <div data-part="item" {...rest}>
          {body}
        </div>
      )}
    </li>
  );
}

/* ------------------------------------------------------------------ Legend indicator */

export interface LegendItem {
  label: ReactNode;
  tone?: Tone;
  /** Any CSS colour; wins over tone. */
  color?: string;
  value?: ReactNode;
}

export interface LegendProps extends HTMLAttributes<HTMLUListElement> {
  items: LegendItem[];
  shape?: "dot" | "square" | "line";
  orientation?: "horizontal" | "vertical";
}

export function Legend({ items, shape = "dot", orientation = "horizontal", className, ...rest }: LegendProps) {
  return (
    <ul className={cx("mi-legend", className)} data-shape={shape === "dot" ? undefined : shape} data-orientation={orientation === "vertical" ? "vertical" : undefined} {...rest}>
      {items.map((item, i) => (
        <li key={i}>
          <span data-part="swatch" data-tone={item.color ? undefined : (item.tone ?? "action")} style={item.color ? ({ "--mi-legend-color": item.color } as CSSProperties) : undefined} aria-hidden="true" />
          <span>{item.label}</span>
          {item.value != null && <span data-part="value">{item.value}</span>}
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ File upload progress */

export function UploadList({ className, ...rest }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={cx("mi-upload-list", className)} aria-live="polite" {...rest} />;
}

export interface UploadItemProps extends LiHTMLAttributes<HTMLLIElement> {
  name: string;
  /** Human size, e.g. "2.4 MB". */
  size?: string;
  /** 0–100 */
  progress?: number;
  state?: "uploading" | "complete" | "error";
  error?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  messages?: { complete?: string; failed?: string };
}

const FileIcon = () => (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M11.5 2.5H6a1.5 1.5 0 0 0-1.5 1.5v12A1.5 1.5 0 0 0 6 17.5h8a1.5 1.5 0 0 0 1.5-1.5V6.5l-4-4Z" strokeLinejoin="round" />
    <path d="M11.5 2.5v4h4" strokeLinejoin="round" />
  </svg>
);

export function UploadItem({ name, size, progress = 0, state = "uploading", error, icon, action, messages, ...rest }: UploadItemProps) {
  const m = { complete: "Complete", failed: "Upload failed", ...messages };
  const status = state === "complete" ? m.complete : state === "error" ? m.failed : `${Math.round(progress)}%`;
  return (
    <li data-state={state} {...rest}>
      <span data-part="icon">{icon ?? <FileIcon />}</span>
      <span data-part="name">{name}</span>
      <span data-part="status">{action ?? status}</span>
      <span data-part="detail">
        {state === "error" ? (
          <span>{error ?? m.failed}</span>
        ) : (
          <>
            <Progress value={state === "complete" ? 100 : progress} label={`${name}: ${status}`} />
            {size && <span>{size}</span>}
          </>
        )}
      </span>
    </li>
  );
}

/* ------------------------------------------------------------------ Rating */

export interface RatingProps extends Omit<HTMLAttributes<HTMLElement>, "onChange" | "defaultValue"> {
  /** Accessible group name, shown as a legend unless `hideLabel`. */
  label: string;
  hideLabel?: boolean;
  /** Form field name for the radios. */
  name?: string;
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  max?: number;
  /** Display only; accepts fractions such as 4.5. */
  readOnly?: boolean;
  size?: "sm" | "md" | "lg";
  messages?: { star?: (n: number, max: number) => string };
}

/** Star rating built on native radios, so it works in forms and without JavaScript. */
export function Rating({ label, hideLabel, name, value, defaultValue, onChange, max = 5, readOnly, size = "md", messages, className, style, ...rest }: RatingProps) {
  const auto = useId();
  const starLabel = messages?.star ?? ((n: number, total: number) => `${n} of ${total} stars`);
  if (readOnly) {
    const v = value ?? defaultValue ?? 0;
    return (
      <span role="img" aria-label={`${label}: ${starLabel(v, max)}`} className={cx("mi-rating", className)} data-readonly="" data-size={size === "md" ? undefined : size} style={{ "--mi-rating": v, "--_max": max, ...style } as CSSProperties} {...rest} />
    );
  }
  const group = name ?? auto;
  return (
    <fieldset className={cx("mi-rating", className)} data-size={size === "md" ? undefined : size} style={style} {...rest}>
      <legend className={hideLabel ? "mi-visually-hidden" : undefined}>{label}</legend>
      {Array.from({ length: max }, (_, i) => {
        const n = i + 1;
        const id = `${group}-${n}`;
        return [
          <input
            key={`i${n}`}
            type="radio"
            id={id}
            name={group}
            value={n}
            {...(value !== undefined ? { checked: value === n, onChange: () => onChange?.(n) } : { defaultChecked: defaultValue === n, onChange: () => onChange?.(n) })}
          />,
          <label key={`l${n}`} htmlFor={id} title={starLabel(n, max)}>
            <span className="mi-visually-hidden">{starLabel(n, max)}</span>
          </label>,
        ];
      })}
    </fieldset>
  );
}

/* ------------------------------------------------------------------ Styled icons */

export interface IconTileProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  variant?: "soft" | "solid" | "outline";
  shape?: "rounded" | "circle";
  size?: "sm" | "md" | "lg";
  /** Accessible name when the icon carries meaning; omit for decorative icons. */
  label?: string;
}

export function IconTile({ tone = "action", variant = "soft", shape = "rounded", size = "md", label, className, ...rest }: IconTileProps) {
  return (
    <span
      className={cx("mi-icon-tile", className)}
      data-tone={tone}
      data-variant={variant === "soft" ? undefined : variant}
      data-shape={shape === "circle" ? "circle" : undefined}
      data-size={size === "md" ? undefined : size}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
    />
  );
}

/* ------------------------------------------------------------------ Timeline */

export function Timeline({ className, ...rest }: HTMLAttributes<HTMLOListElement>) {
  return <ol className={cx("mi-timeline", className)} {...rest} />;
}

export interface TimelineItemProps extends Omit<LiHTMLAttributes<HTMLLIElement>, "title"> {
  title: ReactNode;
  time?: string;
  /** Machine-readable time for the <time> element. */
  dateTime?: string;
  tone?: "action" | "success" | "warning" | "danger" | "neutral";
}

export function TimelineItem({ title, time, dateTime, tone = "action", children, ...rest }: TimelineItemProps) {
  return (
    <li data-tone={tone === "action" ? undefined : tone} {...rest}>
      <p data-part="title">{title}</p>
      {time && <time dateTime={dateTime}>{time}</time>}
      {children && <div data-part="body">{children}</div>}
    </li>
  );
}

/* ------------------------------------------------------------------ Tree view */

export function Tree({ className, ...rest }: HTMLAttributes<HTMLUListElement>) {
  return <ul className={cx("mi-tree", className)} {...rest} />;
}

export interface TreeBranchProps extends LiHTMLAttributes<HTMLLIElement> {
  label: ReactNode;
  icon?: ReactNode;
  meta?: ReactNode;
  defaultOpen?: boolean;
}

/** A folder: native <details>, so it opens with Enter/Space and works without JavaScript. */
export function TreeBranch({ label, icon, meta, defaultOpen, children, ...rest }: TreeBranchProps) {
  return (
    <li {...rest}>
      <details open={defaultOpen}>
        <summary>
          {icon && <span data-part="icon">{icon}</span>}
          <span>{label}</span>
          {meta != null && <span data-part="meta">{meta}</span>}
        </summary>
        <ul>{children}</ul>
      </details>
    </li>
  );
}

export interface TreeLeafProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children"> {
  label: ReactNode;
  icon?: ReactNode;
  meta?: ReactNode;
  current?: boolean;
}

export function TreeLeaf({ label, icon, meta, current, href, ...rest }: TreeLeafProps) {
  const body = (
    <>
      {icon && <span data-part="icon">{icon}</span>}
      <span>{label}</span>
      {meta != null && <span data-part="meta">{meta}</span>}
    </>
  );
  return (
    <li>
      {href ? (
        <a data-part="leaf" href={href} aria-current={current ? "page" : undefined} {...rest}>
          {body}
        </a>
      ) : (
        <span data-part="leaf" aria-current={current ? "true" : undefined}>
          {body}
        </span>
      )}
    </li>
  );
}

/* ------------------------------------------------------------------ Marquee */

export interface MarqueeProps extends HTMLAttributes<HTMLDivElement> {
  /** Seconds per loop. */
  duration?: number;
  reverse?: boolean;
  label?: string;
}

/** Endless strip of logos or quotes. Pauses on hover and focus, and stops for reduced motion. */
export function Marquee({ duration = 30, reverse, label, className, style, children, ...rest }: MarqueeProps) {
  return (
    <div role="region" aria-label={label} className={cx("mi-marquee", className)} data-direction={reverse ? "reverse" : undefined} style={{ "--mi-marquee-duration": `${duration}s`, ...style } as CSSProperties} {...rest}>
      <div data-part="track">{children}</div>
      <div data-part="track" aria-hidden="true" inert>
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Devices */

export interface DeviceProps extends HTMLAttributes<HTMLDivElement> {
  type?: "browser" | "phone" | "tablet" | "laptop";
  /** Address shown in the browser frame. */
  url?: string;
}

export function Device({ type = "browser", url, className, children, ...rest }: DeviceProps) {
  return (
    <div className={cx("mi-device", className)} data-type={type} {...rest}>
      {type === "browser" && (
        <div data-part="bar" aria-hidden="true">
          <span data-part="dots">
            <i />
            <i />
            <i />
          </span>
          {url && <span data-part="url">{url}</span>}
        </div>
      )}
      <div data-part="screen">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ Calendar and date picker */

export interface CalendarProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: ISODate | null;
  defaultValue?: ISODate | null;
  onChange?: (value: ISODate) => void;
  min?: ISODate;
  max?: ISODate;
  /** 0 = Sunday, 1 = Monday (default), 6 = Saturday. */
  weekStart?: number;
  /** BCP 47 locale for month and weekday names. Defaults to the document language. */
  locale?: string;
  isDateDisabled?: (date: ISODate) => boolean;
  messages?: { previous?: string; next?: string };
}

const toDate = (iso: ISODate) => {
  const p = parseISODate(iso)!;
  return new Date(Date.UTC(p.year, p.month, p.day));
};

/** Month grid with the WAI-ARIA date grid keyboard model (arrows, Home/End, PageUp/PageDown). */
export function Calendar({ value, defaultValue, onChange, min, max, weekStart = 1, locale, isDateDisabled, messages, className, ...rest }: CalendarProps) {
  const [inner, setInner] = useState<ISODate | null>(defaultValue ?? null);
  const selected = value !== undefined ? value : inner;
  const [focus, setFocus] = useState<ISODate>(() => selected ?? (min && todayISO() < min ? min : todayISO()));
  const [shouldFocus, setShouldFocus] = useState(false);
  const grid = useRef<HTMLTableElement>(null);
  const titleId = useId();
  const today = todayISO();
  const m = { previous: "Previous month", next: "Next month", ...messages };

  const lang = locale ?? (typeof document !== "undefined" ? document.documentElement.lang || undefined : undefined);
  const monthTitle = useMemo(() => new Intl.DateTimeFormat(lang, { month: "long", year: "numeric", timeZone: "UTC" }).format(toDate(focus)), [focus, lang]);
  const weeks = useMemo(() => monthMatrix(focus, weekStart), [focus, weekStart]);
  const weekdays = weeks[0]!.map((d) => ({
    short: new Intl.DateTimeFormat(lang, { weekday: "narrow", timeZone: "UTC" }).format(toDate(d.date)),
    long: new Intl.DateTimeFormat(lang, { weekday: "long", timeZone: "UTC" }).format(toDate(d.date)),
  }));
  const dayLabel = (iso: ISODate) => new Intl.DateTimeFormat(lang, { dateStyle: "full", timeZone: "UTC" }).format(toDate(iso));
  const disabled = (iso: ISODate) => !isWithin(iso, min, max) || !!isDateDisabled?.(iso);

  useEffect(() => {
    if (!shouldFocus) return;
    grid.current?.querySelector<HTMLButtonElement>(`button[data-date="${focus}"]`)?.focus();
    setShouldFocus(false);
  }, [focus, shouldFocus]);

  const pick = (iso: ISODate) => {
    if (disabled(iso)) return;
    setInner(iso);
    setFocus(iso);
    onChange?.(iso);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
    const dir = getComputedStyle(event.currentTarget).direction === "rtl" ? "rtl" : "ltr";
    const next = calendarKey({ key: event.key, shiftKey: event.shiftKey, date: focus, dir, weekStart });
    if (!next) return;
    event.preventDefault();
    if (!isWithin(next, min, max)) return;
    setFocus(next);
    setShouldFocus(true);
  };

  const step = (months: number) => setFocus(addMonths(focus, months));
  const prevDisabled = !!min && addMonths(focus, -1).slice(0, 7) < min.slice(0, 7);
  const nextDisabled = !!max && addMonths(focus, 1).slice(0, 7) > max.slice(0, 7);

  return (
    <div className={cx("mi-calendar", className)} {...rest}>
      <div data-part="header">
        <button type="button" aria-label={m.previous} onClick={() => step(-1)} disabled={prevDisabled}>
          <Chevron back />
        </button>
        <p data-part="title" id={titleId} aria-live="polite">
          {monthTitle}
        </p>
        <button type="button" aria-label={m.next} onClick={() => step(1)} disabled={nextDisabled}>
          <Chevron />
        </button>
      </div>
      <table role="grid" aria-labelledby={titleId} ref={grid} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {weekdays.map((w) => (
              <th key={w.long} scope="col" abbr={w.long}>
                {w.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]!.date}>
              {week.map((d) => (
                <td key={d.date}>
                  <button
                    type="button"
                    data-date={d.date}
                    tabIndex={d.date === focus ? 0 : -1}
                    aria-label={dayLabel(d.date)}
                    aria-pressed={d.date === selected}
                    aria-current={d.date === today ? "date" : undefined}
                    data-today={d.date === today || undefined}
                    data-outside={!d.inMonth || undefined}
                    disabled={disabled(d.date)}
                    onClick={() => pick(d.date)}
                  >
                    {new Intl.NumberFormat(lang).format(d.day)}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface DatePickerProps extends Omit<CalendarProps, "className" | "style"> {
  /** Visible label text; the field also needs it for screen readers. */
  label?: string;
  name?: string;
  placeholder?: string;
  className?: string;
  style?: CSSProperties;
  id?: string;
  messages?: CalendarProps["messages"] & { open?: string };
}

/** Text field plus a popover calendar. The hidden form value is always an ISO date. */
export function DatePicker({ value, defaultValue, onChange, label, name, placeholder = "Select a date", className, style, id, locale, messages, ...calendar }: DatePickerProps) {
  const [inner, setInner] = useState<ISODate | null>(defaultValue ?? null);
  const selected = value !== undefined ? value : inner;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const auto = useId();
  const inputId = id ?? auto;
  const popId = `${inputId}-popover`;
  const lang = locale ?? (typeof document !== "undefined" ? document.documentElement.lang || undefined : undefined);
  const text = selected ? new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeZone: "UTC" }).format(toDate(selected)) : "";

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    requestAnimationFrame(() => root.current?.querySelector<HTMLButtonElement>('[data-part="popover"] button[tabindex="0"]')?.focus());
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  return (
    <div
      ref={root}
      className={cx("mi-datepicker", className)}
      style={style}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          event.stopPropagation();
          setOpen(false);
          button.current?.focus();
        }
      }}
    >
      <div className="mi-input-group">
        <input id={inputId} className="mi-input" readOnly value={text} placeholder={placeholder} aria-label={label} onClick={() => setOpen(true)} />
        <button ref={button} type="button" className="mi-icon-button" data-variant="ghost" aria-label={messages?.open ?? "Choose date"} aria-haspopup="dialog" aria-expanded={open} aria-controls={popId} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <rect x="3" y="4.5" width="14" height="12.5" rx="2" />
            <path d="M3 8.5h14M7 2.75v3.5M13 2.75v3.5" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      {name && <input type="hidden" name={name} value={selected ?? ""} />}
      <div id={popId} data-part="popover" role="dialog" aria-modal="false" aria-label={label ?? placeholder} hidden={!open}>
        {open && (
          <Calendar
            {...calendar}
            locale={locale}
            messages={messages}
            value={selected}
            onChange={(iso) => {
              setInner(iso);
              onChange?.(iso);
              setOpen(false);
              button.current?.focus();
            }}
          />
        )}
      </div>
    </div>
  );
}


