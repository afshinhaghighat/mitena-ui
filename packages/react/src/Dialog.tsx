"use client";
import {
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type DialogHTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { cx, dialogContract, resolveVariants, type DismissReason } from "@mitena-ui/core";
import { bindDialogDismiss, closeDialog, openDialog } from "@mitena-ui/dom";
import { Button, IconButton } from "./Button.tsx";
import { useMessages } from "./provider.tsx";

export interface DialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, "open" | "title"> {
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, reason?: DismissReason) => void;
  /** Element that opens the dialog (usually a Button). */
  trigger?: ReactElement<{ onClick?: (e: MouseEvent) => void }>;
  title: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  size?: (typeof dialogContract.variants.size)[number];
  placement?: (typeof dialogContract.variants.placement)[number];
  closeOnEscape?: boolean;
  closeOnOutsideClick?: boolean;
  /** Hide the × button (keep another way to close). */
  hideCloseButton?: boolean;
  /** `alertdialog` for confirmations that need an explicit choice. */
  role?: "dialog" | "alertdialog";
  children?: ReactNode;
}

/**
 * Modal dialog on the native `<dialog>` element. Focus moves inside on open and
 * returns to the trigger on close; Escape and backdrop clicks close unless
 * disabled. Rendered in place (top layer), so it inherits the theme scope and
 * direction of where it is used.
 */
export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  {
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    trigger,
    title,
    description,
    footer,
    size,
    placement,
    closeOnEscape = true,
    closeOnOutsideClick = true,
    hideCloseButton = false,
    role = "dialog",
    className,
    children,
    ...rest
  },
  forwarded,
) {
  const messages = useMessages();
  const ref = useRef<HTMLDialogElement>(null);
  useImperativeHandle(forwarded, () => ref.current as HTMLDialogElement);
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : uncontrolled;
  const titleId = useId();
  const descriptionId = useId();
  const v = resolveVariants(dialogContract, { size, placement });

  const setOpen = useCallback(
    (next: boolean, reason?: DismissReason) => {
      if (!controlled) setUncontrolled(next);
      onOpenChange?.(next, reason);
    },
    [controlled, onOpenChange],
  );

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) openDialog(el);
    if (!open && el.open) closeDialog(el);
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const unbind = bindDialogDismiss(el, { closeOnEscape, closeOnOutsideClick, onDismiss: (reason) => setOpen(false, reason) });
    // Native closes (e.g. <form method="dialog">) keep React state in sync.
    const onClose = () => {
      if (open) setOpen(false, "programmatic");
    };
    el.addEventListener("close", onClose);
    return () => {
      unbind();
      el.removeEventListener("close", onClose);
    };
  }, [closeOnEscape, closeOnOutsideClick, setOpen, open]);

  // Close without restoring focus to a removed trigger when unmounted open.
  useEffect(() => {
    const el = ref.current;
    return () => {
      if (el?.open) el.close();
    };
  }, []);

  const triggerEl =
    trigger && isValidElement(trigger)
      ? cloneElement(trigger, {
          "aria-haspopup": "dialog",
          "aria-expanded": open,
          onClick: (e: MouseEvent) => {
            trigger.props.onClick?.(e);
            if (!e.defaultPrevented) setOpen(true);
          },
        } as Record<string, unknown>)
      : null;

  return (
    <>
      {triggerEl}
      <dialog
        ref={ref}
        role={role === "alertdialog" ? "alertdialog" : undefined}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        className={cx("mi-dialog", className)}
        data-size={v.size}
        data-placement={v.placement}
        {...rest}
      >
        <div data-part="header">
          <div>
            <h2 id={titleId} data-part="title">{title}</h2>
            {description && <p id={descriptionId} data-part="description">{description}</p>}
          </div>
          {!hideCloseButton && (
            <IconButton label={messages.close} data-part="close" size="sm" onClick={() => setOpen(false, "close-button")}>
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M5 5l10 10M15 5L5 15" /></svg>
            </IconButton>
          )}
        </div>
        {children !== undefined && <div data-part="body">{children}</div>}
        {footer && <div data-part="footer">{footer}</div>}
      </dialog>
    </>
  );
});

export interface AlertDialogProps extends Omit<DialogProps, "footer" | "role" | "children" | "closeOnOutsideClick"> {
  children?: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  /** Use `danger` for destructive confirmations. */
  intent?: "primary" | "danger";
  onConfirm: () => void | Promise<void>;
}

/** Confirmation that needs an explicit choice; backdrop clicks do not dismiss it. */
export function AlertDialog({ confirmLabel, cancelLabel, intent = "primary", onConfirm, onOpenChange, open, defaultOpen, ...rest }: AlertDialogProps) {
  const [inner, setInner] = useState(defaultOpen ?? false);
  const [busy, setBusy] = useState(false);
  const isOpen = open ?? inner;
  const setOpen = (next: boolean, reason?: DismissReason) => {
    if (open === undefined) setInner(next);
    onOpenChange?.(next, reason);
  };
  return (
    <Dialog
      {...rest}
      role="alertdialog"
      size={rest.size ?? "sm"}
      open={isOpen}
      onOpenChange={setOpen}
      closeOnOutsideClick={false}
      footer={
        <>
          <Button intent="ghost" onClick={() => setOpen(false, "close-button")} data-autofocus="">
            {cancelLabel}
          </Button>
          <Button
            intent={intent}
            loading={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm();
                setOpen(false, "programmatic");
              } finally {
                setBusy(false);
              }
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}

export interface DrawerProps extends Omit<DialogProps, "placement" | "size"> {
  side?: "start" | "end";
}

/** A dialog that slides in from the inline start or end edge (RTL-aware). */
export function Drawer({ side = "end", ...rest }: DrawerProps) {
  return <Dialog {...rest} placement={side} />;
}
