"use client";
import { useState, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "@mitena-ui/core";
import { Drawer } from "./Dialog.tsx";
import { IconButton } from "./Button.tsx";

type Gap = 1 | 2 | 3 | 4 | 6 | 8;
interface LayoutProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  gap?: Gap;
}

export function Stack({ as: Tag = "div", gap, className, ...rest }: LayoutProps) {
  return <Tag className={cx("mi-stack", className)} data-gap={gap} {...rest} />;
}

export function Inline({ as: Tag = "div", gap, justify, nowrap, className, ...rest }: LayoutProps & { justify?: "start" | "between" | "end"; nowrap?: boolean }) {
  return <Tag className={cx("mi-inline", className)} data-gap={gap} data-justify={justify} data-nowrap={nowrap || undefined} {...rest} />;
}

export function Grid({ as: Tag = "div", gap, min, className, style, ...rest }: LayoutProps & { min?: string }) {
  return <Tag className={cx("mi-grid", className)} data-gap={gap} style={{ ...(min ? { "--mi-grid-min": min } : {}), ...style } as CSSProperties} {...rest} />;
}

export function Container({ as: Tag = "div", size, className, ...rest }: HTMLAttributes<HTMLElement> & { as?: ElementType; size?: "sm" | "md" | "lg" }) {
  return <Tag className={cx("mi-container", className)} data-size={size === "md" ? undefined : size} {...rest} />;
}

export function Section({ as: Tag = "section", surface, className, ...rest }: HTMLAttributes<HTMLElement> & { as?: ElementType; surface?: "sunken" | "brand" }) {
  return <Tag className={cx("mi-section", className)} data-surface={surface} {...rest} />;
}

export function Heading({ level = 2, className, ...rest }: HTMLAttributes<HTMLHeadingElement> & { level?: 1 | 2 | 3 | 4 }) {
  const Tag = `h${level}` as "h2";
  return <Tag className={cx("mi-heading", className)} data-level={level} {...rest} />;
}

export function VisuallyHidden({ as: Tag = "span", ...rest }: HTMLAttributes<HTMLElement> & { as?: ElementType }) {
  return <Tag className="mi-visually-hidden" {...rest} />;
}

export interface AppShellProps {
  /** Sidebar content: brand, NavList… Shown in a drawer on narrow screens. */
  sidebar: ReactNode;
  /** Header content (title, search, actions). */
  header: ReactNode;
  /** Label for the narrow-screen navigation button and drawer. */
  navigationLabel?: string;
  children: ReactNode;
  className?: string;
}

/** Responsive dashboard layout: sticky sidebar on wide screens, drawer navigation on narrow ones. */
export function AppShell({ sidebar, header, navigationLabel = "Navigation", children, className }: AppShellProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className={cx("mi-app-shell", className)}>
      <a className="mi-skip-link" href="#mi-main">Skip to content</a>
      <aside data-part="sidebar">{sidebar}</aside>
      <header data-part="header">
        <IconButton label={navigationLabel} data-part="sidebar-toggle" onClick={() => setOpen(true)} aria-expanded={open}>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 6h14M3 10h14M3 14h14" /></svg>
        </IconButton>
        {header}
      </header>
      <main data-part="main" id="mi-main" tabIndex={-1}>{children}</main>
      <Drawer side="start" title={navigationLabel} open={open} onOpenChange={setOpen}>
        {/* Clicking a link inside closes the drawer. */}
        <div onClick={(e) => (e.target as Element).closest("a, button[aria-current]") && setOpen(false)}>{sidebar}</div>
      </Drawer>
    </div>
  );
}
