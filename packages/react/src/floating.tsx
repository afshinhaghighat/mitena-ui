"use client";
import {
  cloneElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { computeAtPoint, computeFloating, cx, rovingIndex, type Placement } from "@mitena-ui/core";
import { useMessages } from "./provider.tsx";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const isRtl = (el: Element) => getComputedStyle(el).direction === "rtl";
const viewport = () => ({ width: document.documentElement.clientWidth || window.innerWidth, height: document.documentElement.clientHeight || window.innerHeight });

/* ------------------------------------------------------------ ContextMenu */

export type ContextMenuEntry =
  | { type?: "item"; label: string; value?: string; icon?: ReactNode; shortcut?: string; onSelect?: () => void; href?: string; intent?: "danger"; disabled?: boolean }
  | { type: "checkbox"; label: string; checked: boolean; onCheckedChange: (checked: boolean) => void; shortcut?: string; disabled?: boolean }
  | { type: "radio"; label: string; checked: boolean; onSelect: () => void; disabled?: boolean }
  | { type: "label"; label: string }
  | { type: "separator" };

export interface ContextMenuProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  items: ContextMenuEntry[];
  /** Accessible name for the menu, e.g. "File actions". */
  label: string;
  /** Long-press delay on touch screens, in ms. Default 550. */
  longPress?: number;
  children: ReactNode;
}

/**
 * Right-click menu for an area. Also opens with Shift+F10 or the ContextMenu
 * key (the area is focusable) and with a long-press on touch screens.
 */
export function ContextMenu({ items, label, longPress = 550, className, children, ...rest }: ContextMenuProps) {
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const target = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);
  const press = useRef<ReturnType<typeof setTimeout>>(undefined);
  const open = point !== null;
  const enabled = () => Array.from(menu.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]:not([aria-disabled="true"])') ?? []);

  const show = (p: { x: number; y: number }) => {
    returnTo.current = document.activeElement instanceof HTMLElement && target.current?.contains(document.activeElement) ? document.activeElement : target.current;
    setPos(null);
    setPoint(p);
  };
  const close = useCallback((refocus = true) => {
    setPoint(null);
    if (refocus) (returnTo.current ?? target.current)?.focus({ preventScroll: true });
  }, []);

  useIsoLayoutEffect(() => {
    if (!point || !menu.current || !target.current) return;
    const r = menu.current.getBoundingClientRect();
    setPos(computeAtPoint(point, { width: r.width, height: r.height }, viewport(), { rtl: isRtl(target.current) }));
  }, [point]);
  useEffect(() => {
    if (!open || !pos) return;
    enabled()[0]?.focus({ preventScroll: true });
  }, [open, pos]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) close(false);
    };
    const onScroll = () => close(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("scroll", onScroll, { capture: true, passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", onScroll);
    };
  }, [open, close]);
  useEffect(() => () => clearTimeout(press.current), []);

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = enabled();
    const current = list.indexOf(e.target as HTMLElement);
    if (e.key === "Escape" || e.key === "Tab") {
      e.preventDefault();
      e.stopPropagation();
      return close();
    }
    if (e.key.length === 1 && /\S/.test(e.key)) {
      const k = e.key.toLowerCase();
      [...list.slice(current + 1), ...list.slice(0, current + 1)].find((i) => (i.dataset.label ?? "").toLowerCase().startsWith(k))?.focus();
      return;
    }
    const next = rovingIndex({ key: e.key, current, count: list.length, orientation: "vertical" });
    if (next !== null) {
      e.preventDefault();
      list[next]?.focus();
    }
  };

  return (
    <div
      ref={target}
      tabIndex={0}
      className={cx("mi-context-target", className)}
      data-open={open ? "" : undefined}
      onContextMenu={(e: ReactMouseEvent) => {
        e.preventDefault();
        if (menu.current?.contains(e.target as Node)) return;
        show({ x: e.clientX, y: e.clientY });
      }}
      onKeyDown={(e) => {
        if (menu.current?.contains(e.target as Node)) return;
        if (e.key === "ContextMenu" || (e.shiftKey && e.key === "F10")) {
          e.preventDefault();
          const r = (e.target as HTMLElement).getBoundingClientRect();
          show({ x: r.left + Math.min(24, r.width / 2), y: r.top + Math.min(24, r.height / 2) });
        }
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "touch") return;
        const p = { x: e.clientX, y: e.clientY };
        press.current = setTimeout(() => show(p), longPress);
      }}
      onPointerUp={() => clearTimeout(press.current)}
      onPointerMove={() => clearTimeout(press.current)}
      onPointerCancel={() => clearTimeout(press.current)}
      {...rest}
    >
      {children}
      <div
        ref={menu}
        role="menu"
        aria-label={label}
        className="mi-context-menu"
        hidden={!open}
        style={{ "--_x": `${pos?.x ?? point?.x ?? 0}px`, "--_y": `${pos?.y ?? point?.y ?? 0}px`, visibility: pos ? undefined : "hidden" } as CSSProperties}
        onKeyDown={onMenuKey}
      >
        {items.map((item, i) => {
          if (item.type === "separator") return <div key={i} role="separator" />;
          if (item.type === "label") return <p key={i} role="presentation" data-part="group-label">{item.label}</p>;
          const disabled = item.disabled || undefined;
          if (item.type === "checkbox" || item.type === "radio") {
            return (
              <button key={i} type="button" role={item.type === "checkbox" ? "menuitemcheckbox" : "menuitemradio"} aria-checked={item.checked} tabIndex={-1} aria-disabled={disabled} data-label={item.label}
                onClick={() => {
                  if (item.disabled) return;
                  if (item.type === "checkbox") item.onCheckedChange(!item.checked);
                  else item.onSelect();
                  close();
                }}
              >
                <span data-part="icon" aria-hidden="true" />
                <span data-part="label">{item.label}</span>
                {"shortcut" in item && item.shortcut && <kbd data-part="shortcut">{item.shortcut}</kbd>}
              </button>
            );
          }
          const body = (
            <>
              <span data-part="icon" aria-hidden="true">{item.icon}</span>
              <span data-part="label">{item.label}</span>
              {item.shortcut && <kbd data-part="shortcut" aria-hidden="true">{item.shortcut}</kbd>}
            </>
          );
          const common = { role: "menuitem", tabIndex: -1, "aria-disabled": disabled, "data-intent": item.intent, "data-label": item.label, "aria-keyshortcuts": item.shortcut?.replace(/\s+/g, "+") };
          return item.href ? (
            <a key={i} href={item.href} {...common} onClick={(e) => (item.disabled ? e.preventDefault() : close(false))}>{body}</a>
          ) : (
            <button key={i} type="button" {...common} onClick={() => {
              if (item.disabled) return;
              item.onSelect?.();
              close();
            }}>{body}</button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------ Popover */

export interface PopoverProps {
  /** The button that opens the popover. It gets aria-expanded and aria-controls. */
  trigger: ReactElement<HTMLAttributes<HTMLElement> & { ref?: unknown }>;
  title?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  placement?: Placement;
  offset?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Hide the close button in the header. */
  hideClose?: boolean;
  /** Max width, e.g. "18rem". */
  width?: string;
  className?: string;
  /** Accessible name when there is no title. */
  label?: string;
}

const supportsPopover = () => typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;

/**
 * A non-modal dialog anchored to its trigger. Renders in the top layer with
 * the native Popover API where available (so it escapes overflow and z-index),
 * closes on Escape and outside clicks, moves focus in
 * on open and back to the trigger on close, and flips to stay on screen.
 */
export function Popover({ trigger, title, footer, children, placement = "bottom-start", offset = 8, open: openProp, onOpenChange, hideClose, width, className, label }: PopoverProps) {
  const messages = useMessages();
  const id = useId();
  const titleId = `${id}-title`;
  const panel = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLElement | null>(null);
  const [inner, setInner] = useState(false);
  const open = openProp ?? inner;
  const [side, setSide] = useState<string>(placement.split("-")[0]!);
  const [native, setNative] = useState(false);
  useEffect(() => setNative(supportsPopover()), []);
  const setOpen = useCallback((next: boolean) => {
    if (openProp === undefined) setInner(next);
    onOpenChange?.(next);
  }, [openProp, onOpenChange]);

  const place = useCallback(() => {
    const p = panel.current;
    const a = anchor.current;
    if (!p || !a) return;
    const ar = a.getBoundingClientRect();
    const pr = p.getBoundingClientRect();
    const r = computeFloating({ x: ar.left, y: ar.top, width: ar.width, height: ar.height }, { width: pr.width, height: pr.height }, viewport(), { placement, offset, rtl: isRtl(a) });
    p.style.setProperty("--_x", `${r.x}px`);
    p.style.setProperty("--_y", `${r.y}px`);
    setSide(r.placement.split("-")[0]!);
  }, [placement, offset]);

  // Mirror React state into the native popover, and native light-dismiss back into state.
  useIsoLayoutEffect(() => {
    const p = panel.current;
    if (!p) return;
    if (native) {
      const shown = p.matches(":popover-open");
      if (open && !shown) p.showPopover();
      if (!open && shown) p.hidePopover();
    }
    if (open) {
      place();
      const first = p.querySelector<HTMLElement>('input, select, textarea, button:not([data-part="close"]), a[href], [tabindex]:not([tabindex="-1"])');
      (first ?? p).focus({ preventScroll: true });
    } else if (p.contains(document.activeElement) || document.activeElement === document.body) {
      anchor.current?.focus({ preventScroll: true });
    }
  }, [open, native]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const p = panel.current;
    if (!p || !native) return;
    const onToggle = (e: Event) => {
      const state = (e as Event & { newState?: string }).newState;
      if (state === "closed" && open) setOpen(false);
    };
    p.addEventListener("toggle", onToggle);
    return () => p.removeEventListener("toggle", onToggle);
  }, [native, open, setOpen]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !anchor.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("scroll", place, { capture: true, passive: true });
    window.addEventListener("resize", place);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("scroll", place, { capture: true });
      window.removeEventListener("resize", place);
    };
  }, [open, native, place, setOpen]);

  const triggerEl = cloneElement(trigger, {
    ref: (el: HTMLElement | null) => {
      anchor.current = el;
    },
    "aria-haspopup": "dialog",
    "aria-expanded": open,
    "aria-controls": id,
    onClick: (e: ReactMouseEvent<HTMLElement>) => {
      trigger.props.onClick?.(e as never);
      setOpen(!open);
    },
  } as Record<string, unknown>);

  return (
    <>
      {triggerEl}
      <div
        ref={panel}
        id={id}
        role="dialog"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : label}
        tabIndex={-1}
        className={cx("mi-popover-panel", className)}
        {...(native ? { popover: "manual" as const } : { hidden: !open })}
        data-open={open ? "" : undefined}
        data-side={side}
        style={width ? ({ "--mi-popover-width": width } as CSSProperties) : undefined}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);
          }
        }}
      >
        {(title || !hideClose) && (
          <div data-part="header">
            {title && <h3 id={titleId} data-part="title">{title}</h3>}
            {!hideClose && (
              <button type="button" className="mi-icon-button" data-size="sm" data-part="close" aria-label={messages.close} onClick={() => setOpen(false)}>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" /></svg>
              </button>
            )}
          </div>
        )}
        <div data-part="body">{children}</div>
        {footer && <div data-part="footer">{footer}</div>}
      </div>
    </>
  );
}
