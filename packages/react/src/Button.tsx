"use client";
import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { buttonContract, cx, iconButtonContract, resolveVariants } from "@motifspan/core";
import { useMessages } from "./provider.tsx";

export type ButtonIntent = (typeof buttonContract.variants.intent)[number];
export type ButtonSize = (typeof buttonContract.variants.size)[number];

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  intent?: ButtonIntent;
  size?: ButtonSize;
  /** Shows a spinner, sets aria-busy and ignores clicks while keeping focus. */
  loading?: boolean;
  /** Accessible text announced while loading. Defaults to the locale's "Loading". */
  loadingLabel?: string;
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
  fullWidth?: boolean;
}

/** Triggers an action. `intent` sets emphasis; `danger` is for destructive actions. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { intent, size, loading = false, loadingLabel, iconStart, iconEnd, fullWidth, className, children, disabled, onClick, type = "button", ...rest },
  ref,
) {
  const messages = useMessages();
  const v = resolveVariants(buttonContract, { intent, size });
  return (
    <button
      ref={ref}
      type={type}
      className={cx("ms-button", className)}
      data-intent={v.intent}
      data-size={v.size}
      data-loading={loading || undefined}
      data-full-width={fullWidth || undefined}
      aria-busy={loading || undefined}
      aria-disabled={loading || undefined}
      disabled={disabled}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      {...rest}
    >
      {loading ? <span className="ms-spinner" data-part="spinner" aria-hidden="true" /> : iconStart && <span data-part="icon" aria-hidden="true">{iconStart}</span>}
      <span data-part="label">{children}</span>
      {loading && <span className="ms-visually-hidden">{loadingLabel ?? messages.loading}</span>}
      {iconEnd && !loading && <span data-part="icon" aria-hidden="true">{iconEnd}</span>}
    </button>
  );
});

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  /** Required accessible name: icon-only controls have no visible text. */
  label: string;
  intent?: (typeof iconButtonContract.variants.intent)[number];
  size?: (typeof iconButtonContract.variants.size)[number];
  children: ReactNode;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, intent, size, className, children, type = "button", ...rest },
  ref,
) {
  const v = resolveVariants(iconButtonContract, { intent, size });
  return (
    <button ref={ref} type={type} aria-label={label} title={label} className={cx("ms-icon-button", className)} data-intent={v.intent} data-size={v.size} {...rest}>
      <span data-part="icon" aria-hidden="true" style={{ display: "contents" }}>{children}</span>
    </button>
  );
});

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name for the group. */
  label: string;
}

export function ButtonGroup({ label, className, ...rest }: ButtonGroupProps) {
  return <div role="group" aria-label={label} className={cx("ms-button-group", className)} {...rest} />;
}
