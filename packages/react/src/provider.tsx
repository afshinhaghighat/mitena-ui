"use client";
import { createContext, useContext, useMemo, useState, type HTMLAttributes, type ReactNode } from "react";
import { directionOf, getMessages, type Messages } from "@motifspan/core";

interface MotifspanContextValue {
  locale: string;
  messages: Messages;
}

const MotifspanContext = createContext<MotifspanContextValue>({ locale: "en", messages: getMessages("en") });

export interface MotifspanProviderProps {
  /** BCP 47 locale for built-in strings and formatting. Default `en`. */
  locale?: string;
  /** Override any built-in UI string. */
  messages?: Partial<Messages>;
  children: ReactNode;
}

/** Sets locale and UI strings for every Motifspan component below it. */
export function MotifspanProvider({ locale = "en", messages, children }: MotifspanProviderProps) {
  const value = useMemo(() => ({ locale, messages: getMessages(locale, messages) }), [locale, messages]);
  return <MotifspanContext.Provider value={value}>{children}</MotifspanContext.Provider>;
}

export function useMotifspan(): MotifspanContextValue {
  return useContext(MotifspanContext);
}

export function useMessages(): Messages {
  return useContext(MotifspanContext).messages;
}

const PortalContext = createContext<HTMLElement | null>(null);

/** The element portals should render into so they inherit the nearest theme scope. */
export function usePortalContainer(): HTMLElement | null {
  return useContext(PortalContext);
}

export interface ThemeScopeProps extends HTMLAttributes<HTMLDivElement> {
  theme?: "light" | "dark" | "auto";
  brand?: string;
  /** Writing direction. Defaults to the direction of `locale` when given. */
  dir?: "ltr" | "rtl";
  locale?: string;
  /** Render as the page root: adds the `ms-root` base styles. */
  root?: boolean;
}

/**
 * Applies a theme, brand and direction to a subtree. Native dialogs inherit it
 * automatically; portalled UI (toasts) renders into a container inside the
 * scope so it inherits the palette and direction too.
 */
export function ThemeScope({ theme, brand, dir, locale, root, className, children, ...rest }: ThemeScopeProps) {
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const direction = dir ?? (locale ? directionOf(locale) : undefined);
  const content = (
    <div
      {...rest}
      className={[root ? "ms-root" : undefined, className].filter(Boolean).join(" ") || undefined}
      data-ms-theme={theme}
      data-ms-brand={brand}
      dir={direction}
      lang={locale}
    >
      <PortalContext.Provider value={portal}>{children}</PortalContext.Provider>
      <div data-ms-portal="" ref={setPortal} />
    </div>
  );
  return locale ? <MotifspanProvider locale={locale}>{content}</MotifspanProvider> : content;
}
