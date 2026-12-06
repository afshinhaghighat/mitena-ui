import { useEffect, useId, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "@mitena-ui/core";

/* ------------------------------------------------------------------ Stepper */

export interface StepItem {
  label: ReactNode;
  description?: ReactNode;
  /** Mark a step as failed. */
  error?: boolean;
  href?: string;
}

export interface StepperProps extends Omit<HTMLAttributes<HTMLOListElement>, "onChange"> {
  steps: StepItem[];
  /** Zero-based index of the current step. Steps before it count as complete. */
  current: number;
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md";
  /** Makes completed steps clickable buttons. */
  onStepClick?: (index: number) => void;
  /** Accessible name, e.g. "Checkout progress". */
  label?: string;
  messages?: { complete?: string; current?: string; error?: string };
}

const Check = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Progress through a multi-step flow. The current step gets `aria-current="step"`. */
export function Stepper({ steps, current, orientation = "horizontal", size = "md", onStepClick, label, messages, className, ...rest }: StepperProps) {
  const m = { complete: "completed", current: "current step", error: "has errors", ...messages };
  return (
    <ol className={cx("mi-stepper", className)} data-orientation={orientation === "vertical" ? "vertical" : undefined} data-size={size === "sm" ? "sm" : undefined} aria-label={label} {...rest}>
      {steps.map((step, i) => {
        const state = step.error ? "error" : i < current ? "complete" : i === current ? "current" : "upcoming";
        const status = state === "complete" ? m.complete : state === "current" ? m.current : state === "error" ? m.error : undefined;
        const body = (
          <>
            <span data-part="marker" aria-hidden="true">{state === "complete" ? <Check /> : state === "error" ? "!" : null}</span>
            <span data-part="copy">
              <span data-part="label">{step.label}</span>
              {step.description && <span data-part="description">{step.description}</span>}
              {status && <span className="mi-visually-hidden">, {status}</span>}
            </span>
          </>
        );
        const clickable = state === "complete" || (state === "error" && i < current);
        return (
          <li key={i} data-state={state} aria-current={state === "current" ? "step" : undefined}>
            {clickable && step.href ? (
              <a data-part="step" href={step.href}>{body}</a>
            ) : clickable && onStepClick ? (
              <button type="button" data-part="step" onClick={() => onStepClick(i)}>{body}</button>
            ) : (
              <div data-part="step">{body}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------------------------------------------ Scrollspy */

/**
 * Returns the id of the section currently being read. A section counts as
 * active once its top passes `offset` pixels from the viewport top.
 */
export function useScrollspy(ids: string[], options: { offset?: number; root?: HTMLElement | null } = {}): string | null {
  const { offset = 96, root = null } = options;
  const [active, setActive] = useState<string | null>(ids[0] ?? null);
  const key = ids.join("|");
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const pick = () => {
      const top = root ? root.getBoundingClientRect().top : 0;
      const doc = document.documentElement;
      const atEnd = root
        ? root.scrollHeight > root.clientHeight && root.scrollTop + root.clientHeight >= root.scrollHeight - 2
        : doc.scrollHeight > window.innerHeight && window.innerHeight + window.scrollY >= doc.scrollHeight - 2;
      let current = els[0]!.id;
      for (const el of els) if (el.getBoundingClientRect().top - top <= offset) current = el.id;
      if (atEnd) current = els[els.length - 1]!.id;
      setActive(current);
    };
    pick();
    const target: HTMLElement | Window = root ?? window;
    target.addEventListener("scroll", pick, { passive: true });
    window.addEventListener("resize", pick);
    return () => {
      target.removeEventListener("scroll", pick);
      window.removeEventListener("resize", pick);
    };
  }, [key, offset, root]); // eslint-disable-line react-hooks/exhaustive-deps
  return active;
}

export interface ScrollspyItem {
  id: string;
  label: ReactNode;
  children?: ScrollspyItem[];
}

export interface ScrollspyProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  items: ScrollspyItem[];
  title?: ReactNode;
  /** Accessible name for the nav. */
  label?: string;
  variant?: "line" | "pills";
  offset?: number;
  /** Scrolling container, when the sections scroll inside an element rather than the page. */
  root?: HTMLElement | null;
}

/** "On this page" navigation that marks the section in view with `aria-current="location"`. */
export function Scrollspy({ items, title, label = "On this page", variant = "line", offset, root, className, ...rest }: ScrollspyProps) {
  const flat = items.flatMap((i) => [i.id, ...(i.children?.map((c) => c.id) ?? [])]);
  const active = useScrollspy(flat, { offset, root });
  const list = (entries: ScrollspyItem[]): ReactNode => (
    <ul>
      {entries.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}>
            {item.label}
          </a>
          {item.children?.length ? list(item.children) : null}
        </li>
      ))}
    </ul>
  );
  return (
    <nav aria-label={label} className={cx("mi-scrollspy", className)} data-variant={variant === "pills" ? "pills" : undefined} {...rest}>
      {title && <p data-part="title">{title}</p>}
      {list(items)}
    </nav>
  );
}

/* ------------------------------------------------------------------ Mega menu */

export interface MegaMenuLink {
  label: ReactNode;
  href: string;
  description?: ReactNode;
  icon?: ReactNode;
}

export interface MegaMenuEntry {
  label: string;
  /** A plain link when there are no groups. */
  href?: string;
  groups?: { title?: ReactNode; links: MegaMenuLink[] }[];
  featured?: { title: ReactNode; text?: ReactNode; href: string };
}

export interface MegaMenuProps extends HTMLAttributes<HTMLElement> {
  items: MegaMenuEntry[];
  /** Accessible name for the navigation landmark. */
  label?: string;
}

const Caret = () => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/**
 * Site navigation with wide dropdown panels. Uses the disclosure pattern
 * (buttons with aria-expanded), not ARIA menus, so links behave like links.
 * Escape and clicks outside close the open panel; only one opens at a time.
 */
export function MegaMenu({ items, label = "Main", className, ...rest }: MegaMenuProps) {
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const triggers = useRef<(HTMLButtonElement | null)[]>([]);
  const uid = useId();

  useEffect(() => {
    if (open === null) return;
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(null);
    };
    const onFocus = (event: FocusEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("focusin", onFocus);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("focusin", onFocus);
    };
  }, [open]);

  return (
    <nav
      ref={root}
      aria-label={label}
      className={cx("mi-megamenu", className)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open !== null) {
          event.stopPropagation();
          triggers.current[open]?.focus();
          setOpen(null);
        }
      }}
      {...rest}
    >
      {items.map((item, i) => {
        if (!item.groups?.length) {
          return (
            <div key={item.label} data-part="item">
              <a href={item.href}>{item.label}</a>
            </div>
          );
        }
        const panelId = `${uid}-panel-${i}`;
        const isOpen = open === i;
        return (
          <div key={item.label} data-part="item">
            <button ref={(el) => void (triggers.current[i] = el)} type="button" data-part="trigger" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpen(isOpen ? null : i)}>
              {item.label}
              <Caret />
            </button>
            <div id={panelId} data-part="panel" hidden={!isOpen} style={{ "--_cols": item.groups.length } as CSSProperties}>
              {item.groups.map((group, g) => (
                <div key={g} data-part="group">
                  {group.title && <p data-part="group-title">{group.title}</p>}
                  <ul>
                    {group.links.map((link) => (
                      <li key={link.href}>
                        <a data-part="link" href={link.href} onClick={() => setOpen(null)}>
                          {link.icon && <span data-part="icon" aria-hidden="true">{link.icon}</span>}
                          <span data-part="link-title">{link.label}</span>
                          {link.description && <span data-part="link-description">{link.description}</span>}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {item.featured && (
                <a data-part="featured" href={item.featured.href} onClick={() => setOpen(null)}>
                  <strong>{item.featured.title}</strong>
                  {item.featured.text && <span>{item.featured.text}</span>}
                </a>
              )}
            </div>
          </div>
        );
      })}
    </nav>
  );
}
