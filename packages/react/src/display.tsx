import { forwardRef, type AnchorHTMLAttributes, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import { badgeContract, calloutContract, cardContract, cx, resolveVariants, skeletonContract } from "@motifspan/core";

type DivProps = HTMLAttributes<HTMLDivElement>;

export interface CardProps extends DivProps {
  variant?: (typeof cardContract.variants.variant)[number];
  padding?: (typeof cardContract.variants.padding)[number];
  /** Whole card is clickable through a `CardLink` inside it. */
  interactive?: boolean;
  as?: "div" | "article" | "section" | "li";
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card({ variant, padding, interactive, as = "div", className, ...rest }, ref) {
  const Tag = as as "div";
  const v = resolveVariants(cardContract, { variant, padding });
  return <Tag ref={ref} className={cx("ms-card", className)} data-variant={v.variant} data-padding={v.padding} data-interactive={interactive || undefined} {...rest} />;
});

export const CardHeader = ({ className, ...rest }: DivProps) => <div data-part="header" className={className} {...rest} />;
export const CardBody = ({ className, ...rest }: DivProps) => <div data-part="body" className={className} {...rest} />;
export const CardFooter = ({ className, ...rest }: DivProps) => <div data-part="footer" className={className} {...rest} />;
export const CardMedia = ({ className, ...rest }: DivProps) => <div data-part="media" className={className} {...rest} />;
export function CardTitle({ as: Tag = "h3", ...rest }: HTMLAttributes<HTMLHeadingElement> & { as?: "h2" | "h3" | "h4" }) {
  return <Tag data-part="title" {...rest} />;
}
export function CardLink(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a data-part="link" {...props} />;
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: (typeof badgeContract.variants.tone)[number];
  dot?: boolean;
}

export function Badge({ tone, dot, className, children, ...rest }: BadgeProps) {
  const v = resolveVariants(badgeContract, { tone });
  return (
    <span className={cx("ms-badge", className)} data-tone={v.tone} {...rest}>
      {dot && <span data-part="dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

export interface CalloutProps extends Omit<DivProps, "title"> {
  tone?: (typeof calloutContract.variants.tone)[number];
  title?: ReactNode;
  icon?: ReactNode;
  /** Announce when it appears: `alert` for danger, `status` otherwise. */
  live?: boolean;
}

/** Inline message for information, success, warnings and errors. */
export function Callout({ tone, title, icon, live, className, children, role, ...rest }: CalloutProps) {
  const v = resolveVariants(calloutContract, { tone });
  return (
    <div className={cx("ms-callout", className)} data-tone={v.tone} role={role ?? (live ? (v.tone === "danger" ? "alert" : "status") : undefined)} {...rest}>
      {icon && <span data-part="icon" aria-hidden="true">{icon}</span>}
      <div data-part="body">
        {title && <p data-part="title">{title}</p>}
        {children}
      </div>
    </div>
  );
}

export interface SkeletonProps extends HTMLAttributes<HTMLSpanElement> {
  shape?: (typeof skeletonContract.variants.shape)[number];
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
}

/** Decorative placeholder. Mark the loading region `aria-busy` instead of labelling skeletons. */
export function Skeleton({ shape, width, height, className, style, ...rest }: SkeletonProps) {
  const v = resolveVariants(skeletonContract, { shape });
  return <span aria-hidden="true" className={cx("ms-skeleton", className)} data-shape={v.shape} style={{ inlineSize: width, blockSize: height, ...style }} {...rest} />;
}

export function Spinner({ label, className, ...rest }: HTMLAttributes<HTMLSpanElement> & { label: string }) {
  return (
    <span role="status" className={className} {...rest}>
      <span className="ms-spinner" aria-hidden="true" />
      <span className="ms-visually-hidden">{label}</span>
    </span>
  );
}

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  label: string;
  /** Visible value text, e.g. "3 of 5 steps". Defaults to a percentage for screen readers. */
  valueText?: string;
}

export function Progress({ value, max = 100, label, valueText, className, style, ...rest }: ProgressProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      className={cx("ms-progress", className)}
      style={{ "--_value": `${pct}%`, ...style } as CSSProperties}
      {...rest}
    >
      <span data-part="bar" />
    </div>
  );
}

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1]![0] : "")).toLocaleUpperCase();
}

export function Avatar({ name, src, size = "md", className, ...rest }: AvatarProps) {
  return (
    <span className={cx("ms-avatar", className)} data-size={size} role="img" aria-label={name} {...rest}>
      {src ? <img src={src} alt="" /> : <span aria-hidden="true">{initials(name)}</span>}
    </span>
  );
}

export interface EmptyStateProps extends Omit<DivProps, "title"> {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  art?: ReactNode;
  tone?: "neutral" | "danger";
  headingLevel?: 2 | 3 | 4;
}

/** Explains an empty or failed view and offers the next step. */
export function EmptyState({ title, description, action, art, tone = "neutral", headingLevel = 3, className, ...rest }: EmptyStateProps) {
  const H = `h${headingLevel}` as "h3";
  return (
    <div className={cx("ms-empty-state", className)} data-tone={tone === "danger" ? "danger" : undefined} role={tone === "danger" ? "alert" : undefined} {...rest}>
      {art ?? <span data-part="art" className="ms-motif" aria-hidden="true" />}
      <H data-part="title">{title}</H>
      {description && <p data-part="description">{description}</p>}
      {action}
    </div>
  );
}

export interface StatProps extends DivProps {
  label: ReactNode;
  value: ReactNode;
  trend?: { value: string; direction: "up" | "down"; label?: string };
}

export function Stat({ label, value, trend, className, ...rest }: StatProps) {
  return (
    <div className={cx("ms-stat", className)} {...rest}>
      <span data-part="label">{label}</span>
      <span data-part="value">{value}</span>
      {trend && (
        <span data-part="trend" data-direction={trend.direction}>
          <span aria-hidden="true">{trend.direction === "up" ? "▲" : "▼"} </span>
          {trend.value}
          {trend.label && <span className="ms-visually-hidden"> {trend.label}</span>}
        </span>
      )}
    </div>
  );
}

export function DescriptionList({ items, className, ...rest }: HTMLAttributes<HTMLDListElement> & { items: { term: ReactNode; description: ReactNode }[] }) {
  return (
    <dl className={cx("ms-description-list", className)} {...rest}>
      {items.map((item, i) => (
        <div key={i} style={{ display: "contents" }}>
          <dt>{item.term}</dt>
          <dd>{item.description}</dd>
        </div>
      ))}
    </dl>
  );
}
