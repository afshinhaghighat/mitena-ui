"use client";
import {
  cloneElement,
  useEffect,
  useId,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { cx, rovingIndex, type Direction } from "@motifspan/core";
import { useMessages } from "./provider.tsx";

function dirOf(el: Element | null): Direction {
  return el && getComputedStyle(el).direction === "rtl" ? "rtl" : "ltr";
}

export interface TabItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  items: TabItem[];
  /** Accessible name for the tab list. */
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: "horizontal" | "vertical";
}

/** Tabs with automatic activation, RTL-aware arrow keys, Home/End and disabled tabs skipped. */
export function Tabs({ items, label, value, defaultValue, onValueChange, orientation = "horizontal", className, ...rest }: TabsProps) {
  const base = useId();
  const [inner, setInner] = useState(defaultValue ?? items.find((i) => !i.disabled)?.value);
  const selected = value ?? inner;
  const listRef = useRef<HTMLDivElement>(null);
  const select = (v: string) => {
    if (value === undefined) setInner(v);
    onValueChange?.(v);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const current = items.findIndex((i) => i.value === selected);
    const next = rovingIndex({ key: event.key, current, count: items.length, orientation, dir: dirOf(listRef.current), isDisabled: (i) => Boolean(items[i]!.disabled) });
    if (next === null) return;
    event.preventDefault();
    select(items[next]!.value);
    listRef.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  };
  return (
    <div className={cx("ms-tabs", className)} {...rest}>
      <div role="tablist" aria-label={label} aria-orientation={orientation === "vertical" ? "vertical" : undefined} ref={listRef} onKeyDown={onKeyDown}>
        {items.map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            id={`${base}-tab-${item.value}`}
            aria-controls={`${base}-panel-${item.value}`}
            aria-selected={item.value === selected}
            tabIndex={item.value === selected ? 0 : -1}
            disabled={item.disabled}
            onClick={() => select(item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item) => (
        <div key={item.value} role="tabpanel" id={`${base}-panel-${item.value}`} aria-labelledby={`${base}-tab-${item.value}`} hidden={item.value !== selected} tabIndex={0}>
          {item.content}
        </div>
      ))}
    </div>
  );
}

export interface AccordionProps extends HTMLAttributes<HTMLDivElement> {
  items: { id: string; title: ReactNode; content: ReactNode; defaultOpen?: boolean }[];
  /** Only one section open at a time (native exclusive `<details name>`). */
  exclusive?: boolean;
}

/** Native details/summary: works without JavaScript and is searchable with find-in-page. */
export function Accordion({ items, exclusive = false, className, ...rest }: AccordionProps) {
  const group = useId();
  return (
    <div className={cx("ms-accordion", className)} {...rest}>
      {items.map((item) => (
        <details key={item.id} name={exclusive ? group : undefined} open={item.defaultOpen}>
          <summary>{item.title}</summary>
          <div>{item.content}</div>
        </details>
      ))}
    </div>
  );
}

export interface BreadcrumbProps extends HTMLAttributes<HTMLElement> {
  items: { label: ReactNode; href?: string }[];
}

export function Breadcrumb({ items, className, ...rest }: BreadcrumbProps) {
  const messages = useMessages();
  return (
    <nav aria-label={messages.breadcrumb} className={cx("ms-breadcrumb", className)} {...rest}>
      <ol>
        {items.map((item, i) => (
          <li key={i}>{i === items.length - 1 || !item.href ? <span aria-current={i === items.length - 1 ? "page" : undefined}>{item.label}</span> : <a href={item.href}>{item.label}</a>}</li>
        ))}
      </ol>
    </nav>
  );
}

/** Page numbers to show: first, last, current ±1, with "…" gaps. */
export function paginationRange(page: number, count: number): (number | "…")[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const pages = new Set([1, count, page - 1, page, page + 1].filter((p) => p >= 1 && p <= count));
  const sorted = [...pages].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1]! > 1) out.push("…");
    out.push(p);
  });
  return out;
}

export interface PaginationProps extends Omit<HTMLAttributes<HTMLElement>, "onChange"> {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, pageCount, onPageChange, className, ...rest }: PaginationProps) {
  const messages = useMessages();
  return (
    <nav aria-label={messages.pagination} className={cx("ms-pagination", className)} {...rest}>
      <ul>
        <li>
          <button type="button" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label={messages.previous}>
            <span aria-hidden="true">‹</span>
          </button>
        </li>
        {paginationRange(page, pageCount).map((p, i) => (
          <li key={i}>
            {p === "…" ? (
              <span aria-hidden="true" style={{ paddingInline: 8 }}>…</span>
            ) : (
              <button type="button" aria-current={p === page ? "page" : undefined} aria-label={messages.pageOf(p, pageCount)} onClick={() => onPageChange(p)}>
                {p}
              </button>
            )}
          </li>
        ))}
        <li>
          <button type="button" onClick={() => onPageChange(page + 1)} disabled={page >= pageCount} aria-label={messages.next}>
            <span aria-hidden="true">›</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}

export interface NavListItem {
  label: ReactNode;
  href?: string;
  icon?: ReactNode;
  current?: boolean;
  count?: ReactNode;
  onClick?: () => void;
}

export function NavList({ items, label, className }: { items: NavListItem[]; label: string; className?: string }) {
  return (
    <nav aria-label={label}>
      <ul className={cx("ms-nav-list", className)}>
        {items.map((item, i) => {
          const inner = (
            <>
              {item.icon && <span aria-hidden="true" style={{ display: "contents" }}>{item.icon}</span>}
              <span>{item.label}</span>
              {item.count !== undefined && <span data-part="count" className="ms-badge">{item.count}</span>}
            </>
          );
          return (
            <li key={i}>
              {item.href ? (
                <a href={item.href} aria-current={item.current ? "page" : undefined} onClick={item.onClick}>{inner}</a>
              ) : (
                <button type="button" aria-current={item.current ? "page" : undefined} onClick={item.onClick}>{inner}</button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export type MenuEntry =
  | { type?: "item"; label: ReactNode; onSelect?: () => void; href?: string; intent?: "danger"; disabled?: boolean; icon?: ReactNode }
  | { type: "separator" };

export interface MenuProps {
  /** The menu button's content. */
  label: ReactNode;
  /** Accessible name when `label` is not text (e.g. an icon). */
  ariaLabel?: string;
  items: MenuEntry[];
  align?: "start" | "end";
  buttonClassName?: string;
  buttonIntent?: "primary" | "secondary" | "ghost";
}

/** Menu button: ArrowDown/Up open and move, Escape closes to the button, outside click closes. */
export function Menu({ label, ariaLabel, items, align = "start", buttonClassName, buttonIntent = "secondary" }: MenuProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const focusTarget = useRef<"first" | "last" | null>(null);
  const itemEls = () => Array.from(root.current?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? []);

  useEffect(() => {
    if (!open) return;
    const list = itemEls();
    if (focusTarget.current === "first") list[0]?.focus();
    if (focusTarget.current === "last") list[list.length - 1]?.focus();
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const close = (refocus: boolean) => {
    setOpen(false);
    if (refocus) button.current?.focus();
  };
  const onMenuKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      close(true);
      return;
    }
    if (e.key === "Tab") {
      setOpen(false);
      return;
    }
    const list = itemEls();
    const next = rovingIndex({ key: e.key, current: list.indexOf(e.target as HTMLElement), count: list.length, orientation: "vertical" });
    if (next !== null) {
      e.preventDefault();
      list[next]?.focus();
    }
  };

  return (
    <div className="ms-menu" data-align={align} ref={root}>
      <button
        ref={button}
        type="button"
        className={cx("ms-button", buttonClassName)}
        data-intent={buttonIntent}
        data-size="md"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        aria-label={ariaLabel}
        onClick={() => {
          focusTarget.current = "first";
          setOpen((o) => !o);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            focusTarget.current = e.key === "ArrowDown" ? "first" : "last";
            setOpen(true);
          }
        }}
      >
        {label}
      </button>
      <div role="menu" id={id} hidden={!open} onKeyDown={onMenuKey}>
        {items.map((item, i) => {
          if (item.type === "separator") return <div key={i} role="separator" />;
          const common = {
            role: "menuitem",
            tabIndex: -1,
            "data-intent": item.intent,
            "aria-disabled": item.disabled || undefined,
            onClick: (e: { preventDefault(): void }) => {
              if (item.disabled) return e.preventDefault();
              item.onSelect?.();
              close(true);
            },
          };
          return item.href ? (
            <a key={i} href={item.href} {...common}>{item.icon}{item.label}</a>
          ) : (
            <button key={i} type="button" {...common}>{item.icon}{item.label}</button>
          );
        })}
      </div>
    </div>
  );
}

export interface TooltipProps {
  content: string;
  children: ReactElement<AnchorHTMLAttributes<HTMLElement>>;
}

/** Supplementary text on hover and focus, linked with aria-describedby. Never put essential info here. */
export function Tooltip({ content, children }: TooltipProps) {
  const id = useId();
  return (
    <span className="ms-tooltip">
      {cloneElement(children, { "aria-describedby": id } as Record<string, unknown>)}
      <span role="tooltip" id={id}>{content}</span>
    </span>
  );
}
