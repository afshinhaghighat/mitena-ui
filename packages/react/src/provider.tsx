"use client";
import { createContext, useContext, useMemo, useState, type HTMLAttributes, type ReactNode } from "react";
import { directionOf, getMessages, type Messages } from "@mitena-ui/core";

interface MitenaContextValue {
  locale: string;
  messages: Messages;
}

const MitenaContext = createContext<MitenaContextValue>({ locale: "en", messages: getMessages("en") });

export interface MitenaProviderProps {
  /** BCP 47 locale for built-in strings and formatting. Default `en`. */
  locale?: string;
  /** Override any built-in UI string. */
  messages?: Partial<Messages>;
  children: ReactNode;
}

/** Sets locale and UI strings for every Mitena component below it. */
export function MitenaProvider({ locale = "en", messages, children }: MitenaProviderProps) {
  const value = useMemo(() => ({ locale, messages: getMessages(locale, messages) }), [locale, messages]);
  return <MitenaContext.Provider value={value}>{children}</MitenaContext.Provider>;
}

export function useMitena(): MitenaContextValue {
  return useContext(MitenaContext);
}

export function useMessages(): Messages {
  return useContext(MitenaContext).messages;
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
  /** Render as the page root: adds the `mi-root` base styles. */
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
      className={[root ? "mi-root" : undefined, className].filter(Boolean).join(" ") || undefined}
      data-mi-theme={theme}
      data-mi-brand={brand}
      dir={direction}
      lang={locale}
    >
      <PortalContext.Provider value={portal}>{children}</PortalContext.Provider>
      <div data-mi-portal="" ref={setPortal} />
    </div>
  );
  return locale ? <MitenaProvider locale={locale}>{content}</MitenaProvider> : content;
}
