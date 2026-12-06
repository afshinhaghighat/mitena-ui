"use client";
import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type AriaAttributes,
  type FieldsetHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { cx } from "@mitena-ui/core";
import { useMessages } from "./provider.tsx";

interface FieldContextValue {
  id: string;
  describedBy: string | undefined;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

const FieldContext = createContext<FieldContextValue | null>(null);

/** Props a control should receive from its Field. Exported for custom controls. */
export function useFieldControl<T extends { id?: string | undefined; "aria-describedby"?: string | undefined; "aria-invalid"?: AriaAttributes["aria-invalid"]; required?: boolean | undefined; disabled?: boolean | undefined }>(props: T): T {
  const field = useContext(FieldContext);
  if (!field) return props;
  return {
    ...props,
    id: props.id ?? field.id,
    "aria-describedby": [field.describedBy, props["aria-describedby"]].filter(Boolean).join(" ") || undefined,
    "aria-invalid": props["aria-invalid"] ?? (field.invalid || undefined),
    required: props.required ?? (field.required || undefined),
    disabled: props.disabled ?? (field.disabled || undefined),
  };
}

export interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  /** Error message. Sets aria-invalid on the control and links the message. */
  error?: ReactNode;
  required?: boolean;
  /** Show "optional" instead of marking required fields (pick one convention per form). */
  optional?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
  children: ReactNode;
}

/** Label, hint and error wired to the control inside it with ids and aria attributes. */
export function Field({ label, hint, error, required = false, optional = false, disabled = false, id, className, children }: FieldProps) {
  const messages = useMessages();
  const auto = useId();
  const controlId = id ?? `${auto}-control`;
  const hintId = hint ? `${controlId}-hint` : undefined;
  const errorId = error ? `${controlId}-error` : undefined;
  return (
    <FieldContext.Provider value={{ id: controlId, describedBy: [errorId, hintId].filter(Boolean).join(" ") || undefined, invalid: Boolean(error), required, disabled }}>
      <div className={cx("mi-field", className)} data-invalid={error ? "" : undefined}>
        <label htmlFor={controlId} data-part="label">
          {label}
          {required && <span data-part="required" aria-hidden="true">*</span>}
          {optional && <span data-part="optional">({messages.optional})</span>}
        </label>
        {hint && <p id={hintId} data-part="hint">{hint}</p>}
        {children}
        {error && <p id={errorId} data-part="error">{error}</p>}
      </div>
    </FieldContext.Provider>
  );
}

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cx("mi-input", className)} {...useFieldControl(props)} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cx("mi-textarea", className)} {...useFieldControl(props)} />;
});

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options?: { value: string; label: string; disabled?: boolean }[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ className, options, placeholder, children, ...props }, ref) {
  return (
    <select ref={ref} className={cx("mi-select", className)} {...useFieldControl(props)}>
      {placeholder && <option value="">{placeholder}</option>}
      {options?.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
      {children}
    </select>
  );
});

export const SearchInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function SearchInput({ className, ...props }, ref) {
  return (
    <div className={cx("mi-search", className)}>
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="9" cy="9" r="6" /><path d="M14 14l4 4" strokeLinecap="round" /></svg>
      <Input ref={ref} type="search" {...props} />
    </div>
  );
});

export const PasswordInput = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, "type">>(function PasswordInput({ className, ...props }, ref) {
  const messages = useMessages();
  const [visible, setVisible] = useState(false);
  const controlProps = useFieldControl(props);
  return (
    <div className={cx("mi-input-group", className)}>
      <input ref={ref} className="mi-input" type={visible ? "text" : "password"} autoComplete="current-password" {...controlProps} />
      <button type="button" className="mi-icon-button" aria-label={visible ? messages.hidePassword : messages.showPassword} aria-pressed={visible} aria-controls={controlProps.id} onClick={() => setVisible((v) => !v)} disabled={controlProps.disabled}>
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z" />
          <circle cx="10" cy="10" r="2.5" />
          {visible && <path d="M3 17L17 3" strokeLinecap="round" />}
        </svg>
      </button>
    </div>
  );
});

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  description?: ReactNode;
  indeterminate?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ label, description, indeterminate = false, className, ...props }, forwarded) {
  const inner = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (inner.current) inner.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return (
    <label className={cx("mi-choice", className)}>
      <input
        ref={(el) => {
          inner.current = el;
          if (typeof forwarded === "function") forwarded(el);
          else if (forwarded) forwarded.current = el;
        }}
        type="checkbox"
        className="mi-checkbox"
        aria-checked={indeterminate ? "mixed" : undefined}
        {...props}
      />
      <span>
        {label}
        {description && <span data-part="description">{description}</span>}
      </span>
    </label>
  );
});

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
  description?: ReactNode;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ label, description, className, ...props }, ref) {
  return (
    <label className={cx("mi-choice", className)} style={{ alignItems: "center" }}>
      <input ref={ref} type="checkbox" role="switch" className="mi-switch" {...props} />
      <span>
        {label}
        {description && <span data-part="description">{description}</span>}
      </span>
    </label>
  );
});

export interface ChoiceOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange" | "defaultValue"> {
  legend: ReactNode;
  name: string;
  options: ChoiceOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: "vertical" | "horizontal";
  error?: ReactNode;
  required?: boolean;
}

/** Native radios in a fieldset: arrow keys, form submission and validation come for free. */
export function RadioGroup({ legend, name, options, value, defaultValue, onValueChange, orientation = "vertical", error, required, className, ...rest }: RadioGroupProps) {
  const errorId = useId();
  return (
    <fieldset className={cx("mi-radio-group", className)} data-orientation={orientation} aria-describedby={error ? errorId : undefined} aria-invalid={error ? true : undefined} {...rest}>
      <legend>
        {legend}
        {required && <span style={{ color: "var(--mi-danger)" }} aria-hidden="true"> *</span>}
      </legend>
      {options.map((o) => (
        <label key={o.value} className="mi-choice">
          <input
            type="radio"
            className="mi-radio"
            name={name}
            value={o.value}
            disabled={o.disabled}
            required={required}
            aria-invalid={error ? true : undefined}
            {...(value !== undefined ? { checked: value === o.value } : { defaultChecked: defaultValue === o.value })}
            onChange={() => onValueChange?.(o.value)}
          />
          <span>
            {o.label}
            {o.description && <span data-part="description">{o.description}</span>}
          </span>
        </label>
      ))}
      {error && (
        <p id={errorId} className="mi-field" style={{ margin: 0 }}>
          <span data-part="error">{error}</span>
        </p>
      )}
    </fieldset>
  );
}

export interface SegmentedControlProps {
  label: string;
  name: string;
  options: { value: string; label: ReactNode; disabled?: boolean }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

/** Single choice among a few options, built on native radios. */
export function SegmentedControl({ label, name, options, value, defaultValue, onValueChange, className }: SegmentedControlProps) {
  return (
    <div role="radiogroup" aria-label={label} className={cx("mi-segmented", className)}>
      {options.map((o) => (
        <label key={o.value}>
          <input
            type="radio"
            name={name}
            value={o.value}
            disabled={o.disabled}
            {...(value !== undefined ? { checked: value === o.value } : { defaultChecked: defaultValue === o.value })}
            onChange={() => onValueChange?.(o.value)}
          />
          <span>{o.label}</span>
        </label>
      ))}
    </div>
  );
}

export interface ErrorSummaryProps {
  errors: { fieldId: string; message: ReactNode }[];
  title?: ReactNode;
  className?: string;
}

/**
 * Lists form errors with links to each field and takes focus when it appears,
 * so keyboard and screen reader users hear what to fix after a failed submit.
 */
export function ErrorSummary({ errors, title, className }: ErrorSummaryProps) {
  const messages = useMessages();
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (errors.length) ref.current?.focus();
  }, [errors.length]);
  if (!errors.length) return null;
  return (
    <div ref={ref} tabIndex={-1} role="alert" aria-labelledby={titleId} className={cx("mi-error-summary", className)}>
      <h2 id={titleId} data-part="title">{title ?? messages.errorSummaryTitle(errors.length)}</h2>
      <ul>
        {errors.map((e) => (
          <li key={e.fieldId}>
            <a
              href={`#${e.fieldId}`}
              onClick={(event) => {
                const target = document.getElementById(e.fieldId);
                if (target) {
                  event.preventDefault();
                  target.focus();
                  target.scrollIntoView({ block: "center" });
                }
              }}
            >
              {e.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
