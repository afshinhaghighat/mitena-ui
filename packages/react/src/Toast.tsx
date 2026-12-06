"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { IconButton } from "./Button.tsx";
import { useMessages, usePortalContainer } from "./provider.tsx";

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: "info" | "success" | "warning" | "danger";
  /** Milliseconds before auto-dismiss; 0 keeps it until dismissed. Default 5000. */
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: number;
}

const ToastContext = createContext<{ show: (t: ToastOptions) => number; dismiss: (id: number) => void } | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast() must be used inside <ToastProvider>.");
  return ctx;
}

/**
 * Renders a polite live region and exposes `useToast().show()`. The region is
 * portalled into the nearest ThemeScope, so toasts keep its theme and direction.
 * Auto-dismiss pauses while the pointer or focus is inside a toast.
 */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const next = useRef(1);
  const scope = usePortalContainer();
  useEffect(() => setMounted(true), []);
  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const show = useCallback((t: ToastOptions) => {
    const id = next.current++;
    setToasts((list) => [...list.slice(-4), { ...t, id }]);
    return id;
  }, []);
  const region = (
    <div className="mi-toast-region" role="status" aria-live="polite" aria-relevant="additions">
      {toasts.map((t) => (
        <Toast key={t.id} item={t} onDismiss={() => dismiss(t.id)} />
      ))}
    </div>
  );
  return (
    <ToastContext.Provider value={{ show, dismiss }}>
      {children}
      {mounted && createPortal(region, scope ?? document.body)}
    </ToastContext.Provider>
  );
}

function Toast({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const messages = useMessages();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const duration = item.duration ?? 5000;
    if (!duration || paused) return;
    const timer = setTimeout(onDismiss, duration);
    return () => clearTimeout(timer);
  }, [item.duration, paused, onDismiss]);
  return (
    <div className="mi-toast" data-tone={item.tone ?? "info"} onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div data-part="body">
        <div data-part="title">{item.title}</div>
        {item.description && <div>{item.description}</div>}
      </div>
      <IconButton label={messages.dismiss} size="sm" onClick={onDismiss}>
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M5 5l10 10M15 5L5 15" /></svg>
      </IconButton>
    </div>
  );
}
