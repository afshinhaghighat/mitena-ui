"use client";
import {
  Fragment,
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type CSSProperties,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import {
  acceptsFile,
  cx,
  defaultPasswordRules,
  formatBytes,
  formatTime,
  matchesQuery,
  parseTime,
  passwordRule,
  passwordStrength,
  stepValue,
  timeSlots,
  type PasswordRule,
  type PasswordStrength,
} from "@mitena-ui/core";
import { useFieldControl } from "./forms.tsx";
import { useMessages, useMitena } from "./provider.tsx";

const XIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M4 4l8 8M12 4l-8 8" />
  </svg>
);

function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  return [controlled ? value : inner, (v: T) => {
    if (!controlled) setInner(v);
    onChange?.(v);
  }];
}

/* ------------------------------------------------------------ InputGroup */

export interface InputGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "prefix"> {
  /** Text or icon before the control, e.g. "https://" or a currency sign. */
  prefix?: ReactNode;
  /** Text, icon or button after the control. */
  suffix?: ReactNode;
  /** `filled` gives addons a tinted background and a divider. */
  variant?: "plain" | "filled";
  children: ReactNode;
}

/** Joins addons, selects and buttons to an input as one control. */
export function InputGroup({ prefix, suffix, variant = "plain", className, children, ...rest }: InputGroupProps) {
  const wrap = (node: ReactNode) => (typeof node === "string" || typeof node === "number" ? <span data-part="addon">{node}</span> : isAddon(node) ? <span data-part="addon">{node}</span> : node);
  return (
    <div className={cx("mi-input-group", className)} data-variant={variant === "filled" ? "filled" : undefined} {...rest}>
      {prefix !== undefined && wrap(prefix)}
      {children}
      {suffix !== undefined && wrap(suffix)}
    </div>
  );
}

function isAddon(node: ReactNode): boolean {
  // Icons (svg) become addons; buttons and selects attach directly.
  return typeof node === "object" && node !== null && "type" in node && node.type === "svg";
}

/* ------------------------------------------------------------ FileInput */

export interface FileInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange" | "title"> {
  /** Main line inside the dropzone. */
  title?: ReactNode;
  /** Secondary line, e.g. allowed types and size. */
  hint?: ReactNode;
  /** Largest accepted file in bytes. */
  maxSize?: number;
  /** Called with the accepted files whenever the list changes. */
  onFilesChange?: (files: File[]) => void;
  messages?: { remove?: string; tooBig?: string; wrongType?: string };
}

/** A dropzone for picking or dropping files, with a removable file list. */
export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  { title, hint, maxSize = Infinity, onFilesChange, messages, className, multiple, accept, disabled, style, ...props },
  ref,
) {
  const { locale } = useMitena();
  const m = { remove: "Remove", tooBig: "Too large", wrongType: "File type not allowed", ...messages };
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);
  const errorOf = (f: File) => (!acceptsFile(f, accept) ? m.wrongType : f.size > maxSize ? `${m.tooBig} (${formatBytes(maxSize, locale)} max)` : null);
  const update = (next: File[]) => {
    setFiles(next);
    onFilesChange?.(next.filter((f) => !errorOf(f)));
  };
  const add = (incoming: FileList | null) => {
    const list = Array.from(incoming ?? []);
    update(multiple ? [...files, ...list.filter((n) => !files.some((f) => f.name === n.name && f.size === n.size))] : list.slice(0, 1));
  };
  const controlProps = useFieldControl({ ...props, disabled });
  return (
    <div className={cx("mi-file-input", className)} style={style}>
      <label
        className="mi-dropzone"
        data-dragging={dragging ? "" : undefined}
        onDragEnter={(e) => (e.preventDefault(), setDragging(true))}
        onDragOver={(e) => (e.preventDefault(), setDragging(true))}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (!disabled) add(e.dataTransfer.files);
        }}
      >
        <input ref={ref} type="file" multiple={multiple} accept={accept} {...controlProps} onChange={(e) => (add(e.target.files), (e.target.value = ""))} />
        <span data-part="icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 16V4m0 0-4 4m4-4 4 4" /><path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></svg>
        </span>
        <span data-part="title">{title ?? <><strong>Click to upload</strong> or drag and drop</>}</span>
        {hint && <span data-part="hint">{hint}</span>}
      </label>
      <ul className="mi-upload-list" data-part="files" aria-live="polite">
        {files.map((file, i) => {
          const error = errorOf(file);
          return (
            <li key={`${file.name}-${file.size}-${i}`} data-state={error ? "error" : "complete"}>
              <span data-part="icon" aria-hidden="true">{(file.name.split(".").pop() ?? "").slice(0, 4)}</span>
              <span data-part="name">{file.name}</span>
              <button type="button" className="mi-icon-button" data-size="sm" data-part="remove" aria-label={`${m.remove} ${file.name}`} onClick={() => update(files.filter((_, j) => j !== i))}>
                <XIcon />
              </button>
              <span data-part="detail">{error ?? formatBytes(file.size, locale)}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
});

/* ------------------------------------------------------------ RangeSlider */

export interface RangeSliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange"> {
  label: ReactNode;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** Formats the visible value and `aria-valuetext`, e.g. `(v) => `${v}%``. */
  format?: (value: number) => string;
  /** Labels under the track, spread evenly. */
  ticks?: ReactNode[];
  /** Hide the live value badge. */
  hideValue?: boolean;
}

/** A styled native range input with a filled track and a live value. */
export const RangeSlider = forwardRef<HTMLInputElement, RangeSliderProps>(function RangeSlider(
  { label, value, defaultValue, onValueChange, format = String, ticks, hideValue, min = 0, max = 100, step, className, id, style, ...props },
  ref,
) {
  const auto = useId();
  const inputId = id ?? auto;
  const [current, setCurrent] = useControllable(value, defaultValue ?? Number(min), onValueChange);
  const lo = Number(min);
  const hi = Number(max);
  const fill = hi === lo ? 0 : ((current - lo) / (hi - lo)) * 100;
  const text = format(current);
  return (
    <div className={cx("mi-range", className)} style={style}>
      <div data-part="header">
        <label htmlFor={inputId}>{label}</label>
        {!hideValue && <output htmlFor={inputId}>{text}</output>}
      </div>
      <input
        ref={ref}
        id={inputId}
        type="range"
        className="mi-range-input"
        min={min}
        max={max}
        step={step}
        value={current}
        aria-valuetext={text !== String(current) ? text : undefined}
        style={{ "--_fill": `${Math.min(100, Math.max(0, fill))}%` } as CSSProperties}
        onChange={(e) => setCurrent(Number(e.target.value))}
        {...props}
      />
      {ticks && (
        <div data-part="ticks" aria-hidden="true">
          {ticks.map((t, i) => <span key={i}>{t}</span>)}
        </div>
      )}
    </div>
  );
});

/* ------------------------------------------------------------ ColorPicker */

export interface ColorSwatch {
  value: string;
  label: string;
}

export interface ColorPickerProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  swatches?: ColorSwatch[];
  /** Accessible name for the color well and hex field, e.g. "Brand color". */
  label?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  messages?: { pick?: string; hex?: string; presets?: string };
}

const toHex = (value: string): string | null => {
  const v = value.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(v)) return `#${[...v].map((c) => c + c).join("")}`;
  if (/^[0-9a-f]{6}$/.test(v)) return `#${v}`;
  return null;
};

/** Native color well, hex field and preset swatches kept in sync. */
export function ColorPicker({ value, defaultValue = "#155dfc", onValueChange, swatches = [], label = "Color", name, disabled, className, messages }: ColorPickerProps) {
  const m = { pick: `${label}: pick a color`, hex: `${label}: hex value`, presets: `${label}: presets`, ...messages };
  const [color, setColor] = useControllable(value, toHex(defaultValue) ?? "#000000", onValueChange);
  const [draft, setDraft] = useState<string | null>(null);
  const invalid = draft !== null && !toHex(draft);
  return (
    <div className={cx("mi-color-picker", className)}>
      <div className="mi-input-group">
        <label data-part="swatch" style={{ "--_color": color } as CSSProperties}>
          <input type="color" name={name} value={color} aria-label={m.pick} disabled={disabled} onChange={(e) => setColor(e.target.value)} />
        </label>
        <input
          className="mi-input"
          data-part="hex"
          value={draft ?? color}
          aria-label={m.hex}
          aria-invalid={invalid || undefined}
          spellCheck={false}
          maxLength={7}
          disabled={disabled}
          onChange={(e) => {
            setDraft(e.target.value);
            const v = toHex(e.target.value);
            if (v && e.target.value.replace("#", "").length === 6) setColor(v);
          }}
          onBlur={() => {
            const v = draft === null ? null : toHex(draft);
            if (v) setColor(v);
            if (v || draft === "") setDraft(null);
          }}
        />
      </div>
      {swatches.length > 0 && (
        <div data-part="swatches" role="group" aria-label={m.presets}>
          {swatches.map((s) => (
            <button key={s.value} type="button" aria-label={s.label} title={s.label} aria-pressed={toHex(s.value) === color} disabled={disabled} style={{ "--_color": s.value } as CSSProperties} onClick={() => (setColor(toHex(s.value) ?? s.value), setDraft(null))} />
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------ NumberInput */

export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step"> {
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  /** `split` puts − and + on either side; `stacked` puts both arrows at the end. */
  variant?: "split" | "stacked";
  messages?: { decrement?: string; increment?: string };
}

const Minus = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M3.5 8h9" /></svg>;
const Plus = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M8 3.5v9M3.5 8h9" /></svg>;
const Up = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4 10 4-4 4 4" /></svg>;
const Down = () => <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>;

/** A number field with decrement and increment buttons that respect min, max and step. */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  { value, defaultValue = null, onValueChange, min, max, step = 1, variant = "split", messages, className, style, ...props },
  ref,
) {
  const m = { decrement: "Decrease", increment: "Increase", ...messages };
  const [current, setCurrent] = useControllable<number | null>(value, defaultValue, onValueChange);
  const [text, setText] = useState<string | null>(null);
  const controlProps = useFieldControl(props);
  const opts = { min: min ?? -Infinity, max: max ?? Infinity, step };
  const bump = (direction: 1 | -1) => {
    setText(null);
    setCurrent(stepValue(current ?? NaN, direction, opts));
  };
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef(bump);
  latest.current = bump;
  const stop = () => clearTimeout(timer.current);
  useEffect(() => stop, []);
  const press = (direction: 1 | -1) => ({
    onPointerDown: (e: ReactPointerEvent) => {
      if (e.button !== 0) return;
      e.preventDefault();
      latest.current(direction);
      const repeat = (delay: number) => {
        timer.current = setTimeout(() => {
          latest.current(direction);
          repeat(Math.max(40, delay * 0.8));
        }, delay);
      };
      repeat(400);
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onClick: (e: ReactMouseEvent) => {
      if (e.detail === 0) bump(direction);
    },
  });
  const atMin = current !== null && min !== undefined && current <= min;
  const atMax = current !== null && max !== undefined && current >= max;
  const dec = (
    <button key="dec" type="button" data-part="decrement" aria-label={m.decrement} disabled={controlProps.disabled || atMin} tabIndex={variant === "stacked" ? -1 : undefined} {...press(-1)}>
      {variant === "stacked" ? <Down /> : <Minus />}
    </button>
  );
  const inc = (
    <button key="inc" type="button" data-part="increment" aria-label={m.increment} disabled={controlProps.disabled || atMax} tabIndex={variant === "stacked" ? -1 : undefined} {...press(1)}>
      {variant === "stacked" ? <Up /> : <Plus />}
    </button>
  );
  const input = (
    <input
      key="input"
      ref={ref}
      type="number"
      inputMode={Number.isInteger(step) ? "numeric" : "decimal"}
      className="mi-input"
      min={min}
      max={max}
      step={step}
      value={text ?? (current ?? "")}
      onChange={(e: ChangeEvent<HTMLInputElement>) => {
        setText(e.target.value);
        if (e.target.value === "") setCurrent(null);
        else if (Number.isFinite(e.target.valueAsNumber)) setCurrent(e.target.valueAsNumber);
      }}
      onBlur={() => setText(null)}
      {...controlProps}
    />
  );
  return (
    <div className={cx("mi-number-input", className)} data-variant={variant === "stacked" ? "stacked" : undefined} style={style}>
      {variant === "stacked" ? [input, inc, dec] : [dec, input, inc]}
    </div>
  );
});

/* ------------------------------------------------------------ StrongPassword */

export interface StrongPasswordProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Rule specs (`min:12`, `upper`, `lower`, `number`, `symbol`) or full rules with your own labels and tests. */
  rules?: (string | PasswordRule)[];
  onStrengthChange?: (strength: PasswordStrength) => void;
  /** `popover` shows the rule list only while the field has focus. */
  layout?: "inline" | "popover";
  /** Show-password toggle. Default true. */
  toggle?: boolean;
  messages?: { strength?: string; levels?: [string, string, string, string] };
}

/** New-password field with a strength meter, a live rule checklist and a show/hide toggle. */
export const StrongPassword = forwardRef<HTMLInputElement, StrongPasswordProps>(function StrongPassword(
  { value, defaultValue = "", onValueChange, rules, onStrengthChange, layout = "inline", toggle = true, messages, className, style, ...props },
  ref,
) {
  const base = useMessages();
  const m = { strength: "Strength:", levels: ["Weak", "Fair", "Good", "Strong"] as const, ...messages };
  const list = useMemo(() => (rules ? rules.map((r) => (typeof r === "string" ? passwordRule(r) : r)) : defaultPasswordRules()), [rules]);
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  const [visible, setVisible] = useState(false);
  const strength = passwordStrength(current, list);
  const rulesId = useId();
  const controlProps = useFieldControl({ ...props, "aria-describedby": [props["aria-describedby"], rulesId].filter(Boolean).join(" ") });
  const lastLevel = useRef(strength.level);
  useEffect(() => {
    if (lastLevel.current !== strength.level) onStrengthChange?.(strength);
    lastLevel.current = strength.level;
  });
  return (
    <div className={cx("mi-strong-password", className)} data-level={strength.level} data-layout={layout === "popover" ? "popover" : undefined} style={style}>
      <div className="mi-input-group">
        <input ref={ref} className="mi-input" type={visible ? "text" : "password"} autoComplete="new-password" value={current} onChange={(e) => setCurrent(e.target.value)} {...controlProps} />
        {toggle && (
          <button type="button" className="mi-icon-button" aria-label={visible ? base.hidePassword : base.showPassword} aria-pressed={visible} aria-controls={controlProps.id} onClick={() => setVisible((v) => !v)} disabled={controlProps.disabled}>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z" />
              <circle cx="10" cy="10" r="2.5" />
              {visible && <path d="M3 17L17 3" strokeLinecap="round" />}
            </svg>
          </button>
        )}
      </div>
      <div data-part="meter" aria-hidden="true"><span /><span /><span /><span /></div>
      <p data-part="level" aria-live="polite">
        {strength.score > 0 && <>{m.strength} <strong>{m.levels[strength.score - 1]}</strong></>}
      </p>
      <ul data-part="rules" id={rulesId}>
        {list.map((r) => (
          <li key={r.id} data-rule={r.id} data-met={strength.passed.includes(r.id)}>{r.label}</li>
        ))}
      </ul>
    </div>
  );
});

/* ------------------------------------------------------------ CharacterCount */

export interface CharacterCountProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "value" | "defaultValue" | "onChange"> {
  max: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Characters left at which the count turns amber and is announced. Default 20. */
  warn?: number;
  /** Render a single-line input instead of a textarea. */
  singleLine?: boolean;
  messages?: { left?: (n: number) => string; over?: (n: number) => string };
}

/**
 * Textarea (or input) with a live "used / max" count. Going past the limit
 * marks the field invalid rather than cutting text off, so pasted text is not
 * silently lost; screen readers hear the count only near or past the limit.
 */
export const CharacterCount = forwardRef<HTMLTextAreaElement & HTMLInputElement, CharacterCountProps>(function CharacterCount(
  { max, value, defaultValue = "", onValueChange, warn = 20, singleLine, messages, className, ...props },
  ref,
) {
  const m = { left: (n: number) => `${n} characters left`, over: (n: number) => `${n} characters over the limit`, ...messages };
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  const used = [...current].length;
  const left = max - used;
  const state = left < 0 ? "over" : left <= warn ? "near" : "ok";
  const countId = useId();
  const controlProps = useFieldControl({ ...props, "aria-describedby": [props["aria-describedby"], countId].filter(Boolean).join(" ") });
  const [announce, setAnnounce] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setAnnounce(state === "ok" ? "" : left < 0 ? m.over(-left) : m.left(left)), 500);
    return () => clearTimeout(t);
  }, [left, state]); // eslint-disable-line react-hooks/exhaustive-deps
  const shared = {
    value: current,
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setCurrent(e.target.value),
    ...controlProps,
    "aria-invalid": controlProps["aria-invalid"] ?? (state === "over" || undefined),
  };
  return (
    <>
      {singleLine ? <input ref={ref} className={cx("mi-input", className)} {...(shared as InputHTMLAttributes<HTMLInputElement>)} /> : <textarea ref={ref} className={cx("mi-textarea", className)} {...shared} />}
      <p className="mi-character-count" data-state={state} id={countId}>
        <span aria-hidden="true">{used} / {max}</span>
        <span className="mi-visually-hidden" aria-live="polite">{announce}</span>
      </p>
    </>
  );
});

/* ------------------------------------------------------------ PinInput */

export interface PinInputProps {
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called once every box is filled. */
  onComplete?: (value: string) => void;
  type?: "numeric" | "alphanumeric";
  /** Hide the characters like a password. */
  mask?: boolean;
  /** Accessible name for the group, e.g. "Verification code". */
  label: string;
  name?: string;
  size?: "sm" | "md";
  /** Show a dash after this many boxes, e.g. 3 for 123-456. */
  separatorAfter?: number;
  disabled?: boolean;
  autoFocus?: boolean;
  invalid?: boolean;
  className?: string;
  messages?: { digit?: (index: number, total: number) => string };
}

/** One box per character for verification codes and PINs, with paste and autofill support. */
export function PinInput({ length = 6, value, defaultValue = "", onValueChange, onComplete, type = "numeric", mask, label, name, size = "md", separatorAfter, disabled, autoFocus, invalid, className, messages }: PinInputProps) {
  const m = { digit: (i: number, n: number) => `Character ${i} of ${n}`, ...messages };
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const chars = Array.from({ length }, (_, i) => current[i] ?? "");
  const allowed = type === "alphanumeric" ? /[\p{L}\p{Nd}]/u : /\p{Nd}/u;
  const commit = (next: string[]) => {
    const v = next.join("").slice(0, length);
    setCurrent(v);
    if (next.every(Boolean) && next.length === length) onComplete?.(v);
  };
  const fill = (start: number, text: string) => {
    const incoming = [...text].filter((c) => allowed.test(c)).map((c) => (type === "alphanumeric" ? c.toUpperCase() : c));
    if (!incoming.length) return;
    const next = [...chars];
    let i = start;
    for (const c of incoming) {
      if (i >= length) break;
      next[i++] = c;
    }
    commit(next);
    refs.current[Math.min(i, length - 1)]?.focus();
  };
  const onKey = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      const next = [...chars];
      if (next[i]) next[i] = "";
      else if (i > 0) {
        next[i - 1] = "";
        refs.current[i - 1]?.focus();
      }
      commit(next);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
      const delta = (e.key === "ArrowRight") !== rtl ? 1 : -1;
      refs.current[Math.max(0, Math.min(length - 1, i + delta))]?.focus();
    }
  };
  const complete = chars.every(Boolean);
  return (
    <div role="group" aria-label={label} className={cx("mi-pin-input", className)} data-size={size === "sm" ? "sm" : undefined} data-mask={mask ? "" : undefined} data-complete={complete && !invalid ? "" : undefined}>
      {chars.map((c, i) => (
        <Fragment key={i}>
          <input
            ref={(el) => {
              refs.current[i] = el;
            }}
            className="mi-input"
            value={c}
            inputMode={type === "numeric" ? "numeric" : "text"}
            autoComplete={i === 0 ? "one-time-code" : "off"}
            autoCapitalize={type === "alphanumeric" ? "characters" : undefined}
            aria-label={m.digit(i + 1, length)}
            aria-invalid={invalid || undefined}
            disabled={disabled}
            autoFocus={autoFocus && i === 0}
            maxLength={length}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              const typed = [...e.target.value].filter((x) => allowed.test(x));
              if (!typed.length) return;
              // Replacing a filled box: keep only the new character.
              fill(i, typed.length === 2 && c && typed[0]!.toUpperCase() === c.toUpperCase() ? typed[1]! : typed.join(""));
            }}
            onKeyDown={onKey(i)}
            onPaste={(e: ClipboardEvent<HTMLInputElement>) => {
              e.preventDefault();
              fill(i, e.clipboardData.getData("text"));
            }}
          />
          {separatorAfter && i === separatorAfter - 1 && i < length - 1 && <span data-part="separator" aria-hidden="true">–</span>}
        </Fragment>
      ))}
      {name && <input type="hidden" name={name} value={current} />}
    </div>
  );
}

/* ------------------------------------------------------------ Repeater */

export interface RepeaterProps {
  /** Renders one row. `index` is the row's position; `key` is stable for ids. */
  children: (index: number, key: number) => ReactNode;
  defaultCount?: number;
  min?: number;
  max?: number;
  onCountChange?: (count: number) => void;
  className?: string;
  messages?: { add?: ReactNode; remove?: (index: number) => string; added?: string; removed?: string };
}

/**
 * Repeats a group of fields ("copy markup"): add rows up to `max`, remove rows
 * down to `min`. Focus moves to a new row's first field and, on removal, to
 * the previous row, and a polite status line announces the change.
 */
export function Repeater({ children, defaultCount = 1, min = 1, max = Infinity, onCountChange, className, messages }: RepeaterProps) {
  const m = { add: "Add another", remove: (i: number) => `Remove row ${i}`, added: "Row added", removed: "Row removed", ...messages };
  const next = useRef(defaultCount);
  const [keys, setKeys] = useState(() => Array.from({ length: defaultCount }, (_, i) => i));
  const [status, setStatus] = useState("");
  const focusKey = useRef<number | null>(null);
  const rowRefs = useRef(new Map<number, HTMLDivElement>());
  useEffect(() => {
    if (focusKey.current === null) return;
    rowRefs.current.get(focusKey.current)?.querySelector<HTMLElement>("input, select, textarea")?.focus();
    focusKey.current = null;
  }, [keys]);
  const update = (list: number[], message: string) => {
    setKeys(list);
    setStatus(`${message}. ${list.length}${Number.isFinite(max) ? ` / ${max}` : ""}`);
    onCountChange?.(list.length);
  };
  return (
    <div className={cx("mi-repeater", className)}>
      <div data-part="items">
        {keys.map((key, i) => (
          <div
            key={key}
            data-part="item"
            ref={(el) => {
              if (el) rowRefs.current.set(key, el);
              else rowRefs.current.delete(key);
            }}
          >
            {children(i, key)}
            <button
              type="button"
              className="mi-icon-button"
              data-part="remove"
              aria-label={m.remove(i + 1)}
              disabled={keys.length <= min}
              onClick={() => {
                focusKey.current = keys[i - 1] ?? keys[i + 1] ?? null;
                update(keys.filter((k) => k !== key), m.removed);
              }}
            >
              <XIcon />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="mi-button"
        data-intent="secondary"
        data-size="sm"
        data-part="add"
        disabled={keys.length >= max}
        onClick={() => {
          const key = next.current++;
          focusKey.current = key;
          update([...keys, key], m.added);
        }}
      >
        <Plus /> {m.add}
      </button>
      <p data-part="status" aria-live="polite" className="mi-visually-hidden">{status}</p>
    </div>
  );
}

/* ------------------------------------------------------------ SearchBox */

export interface SearchBoxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "size"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Global shortcut that focuses the field: "/" or "mod+k" (Ctrl or ⌘ + K). */
  shortcut?: "/" | "mod+k";
  size?: "md" | "lg";
  messages?: { clear?: string };
}

const isMac = () => typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** Search field with a clear button, Escape to clear and an optional global shortcut. */
export const SearchBox = forwardRef<HTMLInputElement, SearchBoxProps>(function SearchBox(
  { value, defaultValue = "", onValueChange, shortcut, size = "md", messages, className, style, onFocus, onBlur, onKeyDown, ...props },
  forwarded,
) {
  const m = { clear: "Clear search", ...messages };
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  const [focused, setFocused] = useState(false);
  const [mac, setMac] = useState(false);
  const inner = useRef<HTMLInputElement | null>(null);
  useEffect(() => setMac(isMac()), []);
  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      const hit = shortcut === "mod+k" ? (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" : !typing && e.key === shortcut;
      if (!hit || e.defaultPrevented || !inner.current || inner.current.disabled) return;
      e.preventDefault();
      inner.current.focus();
      inner.current.select();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcut]);
  const clear = () => {
    setCurrent("");
    inner.current?.focus();
  };
  const controlProps = useFieldControl(props);
  return (
    <div className={cx("mi-search-box", className)} data-size={size === "lg" ? "lg" : undefined} style={style}>
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="9" cy="9" r="6" /><path d="M14 14l4 4" strokeLinecap="round" /></svg>
      <input
        ref={(el) => {
          inner.current = el;
          if (typeof forwarded === "function") forwarded(el);
          else if (forwarded) forwarded.current = el;
        }}
        type="search"
        className="mi-input"
        value={current}
        aria-keyshortcuts={shortcut ? (shortcut === "mod+k" ? (mac ? "Meta+K" : "Control+K") : "/") : undefined}
        onChange={(e) => setCurrent(e.target.value)}
        onFocus={(e) => (setFocused(true), onFocus?.(e))}
        onBlur={(e) => (setFocused(false), onBlur?.(e))}
        onKeyDown={(e) => {
          if (e.key === "Escape" && current) {
            e.preventDefault();
            clear();
          }
          onKeyDown?.(e);
        }}
        {...controlProps}
      />
      {shortcut && !current && !focused && (
        <span className="mi-kbd-combo" data-part="shortcut" aria-hidden="true">
          {shortcut === "mod+k" ? <><kbd className="mi-kbd">{mac ? "⌘" : "Ctrl"}</kbd><kbd className="mi-kbd">K</kbd></> : <kbd className="mi-kbd">/</kbd>}
        </span>
      )}
      {current && (
        <button type="button" data-part="clear" aria-label={m.clear} onClick={clear}>
          <XIcon />
        </button>
      )}
    </div>
  );
});

/* ------------------------------------------------------------ Combobox */

export interface ComboboxOption {
  value: string;
  label: string;
  description?: ReactNode;
  /** Extra words that match while filtering, e.g. a country code. */
  keywords?: string;
  /** Avatar, flag or icon before the label. */
  media?: ReactNode;
  disabled?: boolean;
}

interface ComboboxBase {
  options: ComboboxOption[];
  /** Accessible name when there is no surrounding Field label. */
  label?: string;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
  /** Accept typed text that matches no option (single mode). Use `parse` to normalize it. */
  allowCustom?: boolean;
  parse?: (text: string) => string | null;
  /** Display text for a value that has no option (custom values). */
  formatValue?: (value: string) => string;
  /** Called with the query as the user types, e.g. to fetch options from a server. */
  onQueryChange?: (query: string) => void;
  /** Skip built-in filtering, for options you already filtered (server search). */
  manualFilter?: boolean;
  messages?: { empty?: ReactNode; toggle?: string; remove?: (label: string) => string; selected?: (count: number) => string };
  /** @internal Used by TimePicker for tabular figures. */
  kind?: "time";
}

export type ComboboxProps = ComboboxBase &
  (
    | { multiple?: false; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }
    | { multiple: true; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }
  );

const Clock = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7" /><path d="M10 6v4l2.5 2" /></svg>;
const Chevron = () => <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>;

/**
 * Text field with a filtered list of options (ARIA 1.2 combobox, list
 * autocomplete). `multiple` turns it into an advanced select with chips.
 */
export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>(function Combobox(props, ref) {
  const { options, label, placeholder, name, disabled, invalid, id, className, allowCustom, parse, formatValue, onQueryChange, manualFilter, messages, kind } = props;
  const base = useMessages();
  const m = { empty: base.noResults, toggle: "Show options", remove: (l: string) => `Remove ${l}`, selected: (n: number) => `${n} selected`, ...messages };
  const multiple = props.multiple === true;
  const toArray = (v: string | string[] | undefined) => (v === undefined ? undefined : Array.isArray(v) ? v : v ? [v] : []);
  const [inner, setInner] = useState<string[]>(() => toArray(props.defaultValue) ?? []);
  const controlled = props.value !== undefined;
  const selected = controlled ? toArray(props.value)! : inner;
  const setSelected = (next: string[]) => {
    if (!controlled) setInner(next);
    if (multiple) (props.onValueChange as ((v: string[]) => void) | undefined)?.(next);
    else (props.onValueChange as ((v: string) => void) | undefined)?.(next[0] ?? "");
  };
  const auto = useId();
  const listId = `${auto}-list`;
  const controlProps = useFieldControl({ id, disabled, "aria-invalid": invalid || undefined });
  const display = (v: string) => options.find((o) => o.value === v)?.label ?? formatValue?.(v) ?? v;
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const text = query ?? (multiple ? "" : selected[0] ? display(selected[0]) : "");
  const filtered = manualFilter || query === null ? options : options.filter((o) => matchesQuery(`${o.label} ${o.keywords ?? ""}`, query));
  const enabled = filtered.filter((o) => !o.disabled);
  const optionId = (v: string) => `${auto}-opt-${options.findIndex((o) => o.value === v)}`;

  useEffect(() => {
    if (!open || !active) return;
    listRef.current?.ownerDocument.getElementById(optionId(active))?.scrollIntoView?.({ block: "nearest" });
  }, [active, open]); // eslint-disable-line react-hooks/exhaustive-deps

  const show = () => {
    if (disabled) return;
    setOpen(true);
    if (!active) setActive(options.find((o) => selected.includes(o.value) && !o.disabled)?.value ?? null);
  };
  const hide = () => {
    setOpen(false);
    setActive(null);
  };
  const pick = (o: ComboboxOption) => {
    if (o.disabled) return;
    if (multiple) {
      setSelected(selected.includes(o.value) ? selected.filter((v) => v !== o.value) : [...selected, o.value]);
      setQuery(null);
      setActive(o.value);
    } else {
      setSelected([o.value]);
      setQuery(null);
      hide();
    }
  };
  const commitTyped = () => {
    if (query === null) return;
    const typed = query.trim();
    setQuery(null);
    if (multiple) return;
    if (!typed) return selected.length ? setSelected([]) : undefined;
    const exact = options.find((o) => o.label.toLowerCase() === typed.toLowerCase());
    if (exact) return setSelected([exact.value]);
    if (allowCustom) {
      const v = parse ? parse(typed) : typed;
      if (v) setSelected([v]);
    }
  };
  const move = (delta: number) => {
    if (!enabled.length) return;
    const i = active ? enabled.findIndex((o) => o.value === active) : -1;
    const next = i < 0 ? (delta > 0 ? 0 : enabled.length - 1) : (i + delta + enabled.length) % enabled.length;
    setActive(enabled[next]!.value);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) show();
        if (!e.altKey) move(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) show();
        move(-1);
        break;
      case "Enter": {
        const o = open && active ? options.find((x) => x.value === active) : undefined;
        if (o) {
          e.preventDefault();
          pick(o);
        } else if (query) {
          e.preventDefault();
          commitTyped();
          hide();
        }
        break;
      }
      case "Escape":
        if (open) {
          e.preventDefault();
          hide();
          setQuery(null);
        } else if (text) {
          e.preventDefault();
          if (multiple) setQuery(null);
          else setSelected([]);
        }
        break;
      case "Backspace":
        if (multiple && !text && selected.length) setSelected(selected.slice(0, -1));
        break;
      case "Tab":
        if (open) hide();
        break;
    }
  };
  const optionLabel = (o: ComboboxOption) => o.label;
  return (
    <div className={cx("mi-combobox", className)} data-multiple={multiple ? "" : undefined} data-time={kind === "time" ? "" : undefined}
      onBlur={(e) => {
        if (e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget)) return;
        hide();
        commitTyped();
      }}
    >
      <div data-part="control" onClick={(e) => e.target === e.currentTarget && inputRef.current?.focus()}>
        {multiple && selected.map((v) => (
          <span key={v} data-part="chip">
            <span>{display(v)}</span>
            <button type="button" tabIndex={-1} aria-label={m.remove(display(v))} onMouseDown={(e) => e.preventDefault()} onClick={() => (setSelected(selected.filter((x) => x !== v)), inputRef.current?.focus())} disabled={disabled}>
              <XIcon />
            </button>
          </span>
        ))}
        <input
          ref={(el) => {
            inputRef.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
          data-part="input"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && active ? optionId(active) : undefined}
          aria-label={label}
          autoComplete="off"
          placeholder={multiple && selected.length ? undefined : placeholder}
          value={text}
          onChange={(e) => {
            setQuery(e.target.value);
            onQueryChange?.(e.target.value);
            setOpen(true);
            const first = (manualFilter ? options : options.filter((o) => matchesQuery(`${o.label} ${o.keywords ?? ""}`, e.target.value))).find((o) => !o.disabled);
            setActive(e.target.value && first ? first.value : null);
          }}
          onClick={() => (open ? undefined : show())}
          onKeyDown={onKeyDown}
          {...controlProps}
        />
        <button type="button" data-part="toggle" tabIndex={-1} aria-label={m.toggle} aria-controls={listId} aria-expanded={open} disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            if (open) hide();
            else {
              setQuery(null);
              show();
            }
            inputRef.current?.focus();
          }}
        >
          {kind === "time" ? <Clock /> : <Chevron />}
        </button>
      </div>
      <ul ref={listRef} id={listId} role="listbox" aria-label={label} aria-multiselectable={multiple || undefined} hidden={!open} onMouseDown={(e) => e.preventDefault()}>
        {filtered.map((o) => (
          <li
            key={o.value}
            id={optionId(o.value)}
            role="option"
            aria-selected={selected.includes(o.value)}
            aria-disabled={o.disabled || undefined}
            data-active={active === o.value ? "" : undefined}
            onMouseMove={() => !o.disabled && active !== o.value && setActive(o.value)}
            onClick={() => pick(o)}
          >
            {o.media && <span data-part="option-media" aria-hidden="true">{o.media}</span>}
            <span data-part="option-label">
              {optionLabel(o)}
              {o.description && <span data-part="option-description">{o.description}</span>}
            </span>
          </li>
        ))}
        {filtered.length === 0 && <li data-part="empty" role="presentation">{m.empty}</li>}
      </ul>
      {name && (multiple ? selected.map((v) => <input key={v} type="hidden" name={name} value={v} />) : <input type="hidden" name={name} value={selected[0] ?? ""} />)}
      {multiple && <span className="mi-visually-hidden" aria-live="polite">{selected.length ? m.selected(selected.length) : ""}</span>}
    </div>
  );
});

/* ------------------------------------------------------------ TimePicker */

export interface TimePickerProps extends Omit<ComboboxBase, "options" | "allowCustom" | "parse" | "formatValue" | "kind"> {
  /** `HH:MM` (24-hour) value. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Minutes between suggested times. Default 30. */
  step?: number;
  /** Earliest and latest suggested times, `HH:MM`. */
  min?: string;
  max?: string;
  /** Force a 12- or 24-hour clock; defaults to the locale's. */
  hour12?: boolean;
  locale?: string;
}

/**
 * Time field built on Combobox: pick a suggested slot or type a time in any
 * common form ("9", "930", "9:30 pm", "21.30"). The value is always `HH:MM`.
 */
export const TimePicker = forwardRef<HTMLInputElement, TimePickerProps>(function TimePicker({ step = 30, min = "00:00", max = "23:59", hour12, locale, value, defaultValue, onValueChange, className, ...rest }, ref) {
  const ctx = useMitena();
  const loc = locale ?? ctx.locale;
  const options = useMemo(() => timeSlots({ step, start: min, end: max }).map((t) => ({ value: t, label: formatTime(t, loc, { hour12 }), keywords: t })), [step, min, max, loc, hour12]);
  return (
      <Combobox
        ref={ref}
        {...rest}
        kind="time"
        className={className}
        options={options}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        allowCustom
        parse={parseTime}
        formatValue={(v) => formatTime(v, loc, { hour12 })}
      />
  );
});
