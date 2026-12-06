"use client";
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { ChartConfiguration, ChartType } from "chart.js";
import { cx } from "@mitena-ui/core";
import type { MountedChart } from "./chart.ts";
import type { MapMarker, MountedMap } from "./map.ts";
import type { MountedSortable, SortableMessages } from "./sortable.ts";
import type { EditorCommand, MountedEditor } from "./editor.ts";
import type { CelebrateOptions } from "./confetti.ts";
import { ICONS } from "./icons.ts";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function LucideIcon({ name }: { name: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: ICONS[name] ?? "" }}
    />
  );
}

/* ------------------------------------------------------------------ Chart */

export interface ChartProps<T extends ChartType = ChartType> {
  /** A Chart.js configuration. Colors, fonts and grid lines come from the theme. */
  config: ChartConfiguration<T>;
  /** Text alternative for the canvas, e.g. "Weekly signups, rising from 120 to 310". */
  label: string;
  title?: ReactNode;
  /** A headline figure shown beside the title. */
  value?: ReactNode;
  meta?: ReactNode;
  /** Plot height in CSS units. Default 240px. */
  height?: string;
  /** Fallback content inside the canvas, such as a data table, for assistive tech. */
  children?: ReactNode;
  className?: string;
  onReady?: (chart: MountedChart["chart"]) => void;
}

/** A Chart.js chart that follows the Mitena UI theme, including dark mode and brand changes. */
export function Chart<T extends ChartType = ChartType>({ config, label, title, value, meta, height, children, className, onReady }: ChartProps<T>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ready = useRef(onReady);
  ready.current = onReady;
  useEffect(() => {
    let mounted: MountedChart | null = null;
    let cancelled = false;
    void import("./chart.ts").then(async ({ mountChart }) => {
      if (cancelled || !canvas.current) return;
      mounted = await mountChart(canvas.current, config);
      if (cancelled) mounted.destroy();
      else ready.current?.(mounted.chart);
    });
    return () => {
      cancelled = true;
      mounted?.destroy();
    };
  }, [config]);
  const hasHeader = title != null || value != null || meta != null;
  return (
    <figure className={cx("mi-chart", className)} style={height ? ({ "--mi-chart-height": height } as CSSProperties) : undefined}>
      {hasHeader && (
        <figcaption>
          <span>
            {title != null && <span data-part="title">{title}</span>}
            {meta != null && (
              <>
                <br />
                <span data-part="meta">{meta}</span>
              </>
            )}
          </span>
          {value != null && <span data-part="value">{value}</span>}
        </figcaption>
      )}
      <div data-part="plot">
        <canvas ref={canvas} role="img" aria-label={label}>
          {children}
        </canvas>
      </div>
    </figure>
  );
}

/* ---------------------------------------------------------------- MapView */

export interface MapViewProps {
  center: [number, number];
  zoom?: number;
  markers?: MapMarker[];
  /** Accessible name of the map region, e.g. "Our studios in Berlin". */
  label: string;
  /** Shows a row of buttons, one per marker, that pan to it. Default true. */
  showPlaces?: boolean;
  placesLabel?: string;
  tiles?: string;
  attribution?: string;
  height?: string;
  className?: string;
}

/**
 * A Leaflet map with themed markers and popups. The place buttons give
 * keyboard and screen reader users a direct way to every marker.
 */
export function MapView({ center, zoom = 12, markers = [], label, showPlaces = true, placesLabel = "Places", tiles, attribution, height, className }: MapViewProps) {
  const canvas = useRef<HTMLDivElement>(null);
  const map = useRef<MountedMap | null>(null);
  const key = JSON.stringify([center, zoom, markers, tiles, attribution]);
  useEffect(() => {
    let cancelled = false;
    void import("./map.ts").then(async ({ mountMap }) => {
      if (cancelled || !canvas.current) return;
      const mounted = await mountMap(canvas.current, { center, zoom, markers, ...(tiles ? { tiles } : {}), ...(attribution ? { attribution } : {}) });
      if (cancelled) mounted.destroy();
      else map.current = mounted;
    });
    return () => {
      cancelled = true;
      map.current?.destroy();
      map.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <div className={cx("mi-map", className)} role="region" aria-label={label} style={height ? ({ "--mi-map-height": height } as CSSProperties) : undefined}>
      <div ref={canvas} data-part="canvas" />
      {showPlaces && markers.length > 0 && (
        <ul data-part="places" aria-label={placesLabel}>
          {markers.map((m, i) => (
            <li key={`${m.lat},${m.lng},${i}`}>
              <button type="button" onClick={() => map.current?.focusMarker(i)}>
                {m.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ----------------------------------------------------------- SortableList */

export interface SortableListProps<T> {
  items: T[];
  getId: (item: T) => string;
  /** Plain-text name used in announcements and the handle's label. */
  getLabel: (item: T) => string;
  renderItem?: (item: T, index: number) => ReactNode;
  /** Receives the items in their new order. */
  onReorder: (items: T[], move: { from: number; to: number }) => void;
  /** Accessible name of the list. */
  label: string;
  /** Builds the handle's label. Default "Reorder {label}". */
  handleLabel?: (label: string) => string;
  /** Lets items move between lists with the same group name. */
  group?: string;
  messages?: Partial<SortableMessages>;
  className?: string;
}

/**
 * A list reordered by dragging the handle (SortableJS) or from the keyboard:
 * Space picks an item up, arrow keys move it, Space drops and Escape cancels.
 */
export function SortableList<T>({ items, getId, getLabel, renderItem, onReorder, label, handleLabel = (l) => `Reorder ${l}`, group, messages, className }: SortableListProps<T>) {
  const list = useRef<HTMLUListElement>(null);
  const latest = useRef({ items, getId, onReorder });
  latest.current = { items, getId, onReorder };
  const refocus = useRef<string | null>(null);
  useEffect(() => {
    let mounted: MountedSortable | null = null;
    let cancelled = false;
    const el = list.current;
    if (!el) return;
    void import("./sortable.ts").then(async ({ mountSortable }) => {
      if (cancelled) return;
      mounted = await mountSortable(el, {
        ...(group ? { group } : {}),
        ...(messages ? { messages } : {}),
        onReorder: ({ order, from, to }) => {
          const { items: current, getId: id, onReorder: report } = latest.current;
          // The DOM was moved by the sorter. Put it back in React's order and
          // let React apply the new order, so the two never disagree.
          if (el.contains(document.activeElement)) refocus.current = order[to] ?? null;
          const byId = new Map(Array.from(el.children).map((c) => [(c as HTMLElement).dataset.id ?? "", c]));
          current.forEach((item) => {
            const node = byId.get(id(item));
            if (node) el.append(node);
          });
          const lookup = new Map(current.map((item) => [id(item), item]));
          report(order.map((o) => lookup.get(o)).filter((x): x is T => x !== undefined), { from, to });
        },
      });
      if (cancelled) mounted.destroy();
    });
    return () => {
      cancelled = true;
      mounted?.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [group]);
  useIsoLayoutEffect(() => {
    const id = refocus.current;
    if (!id || !list.current) return;
    refocus.current = null;
    const item = Array.from(list.current.children).find((c) => (c as HTMLElement).dataset.id === id);
    item?.querySelector<HTMLElement>('[data-part="handle"]')?.focus();
  });
  return (
    <div>
      <ul ref={list} className={cx("mi-sortable", className)} aria-label={label}>
        {items.map((item, i) => {
          const id = getId(item);
          const text = getLabel(item);
          return (
            <li key={id} data-id={id} data-label={text}>
              <button type="button" data-part="handle" aria-label={handleLabel(text)} aria-pressed="false">
                <LucideIcon name="handle" />
              </button>
              <span data-part="label">{renderItem ? renderItem(item, i) : text}</span>
            </li>
          );
        })}
      </ul>
      <div data-mi-sortable-live="" className="mi-visually-hidden" aria-live="assertive" />
    </div>
  );
}

/* --------------------------------------------------------- RichTextEditor */

const COMMAND_LABELS: Record<EditorCommand, string> = {
  bold: "Bold",
  italic: "Italic",
  strike: "Strikethrough",
  code: "Inline code",
  "heading-2": "Heading 2",
  "heading-3": "Heading 3",
  "bullet-list": "Bulleted list",
  "ordered-list": "Numbered list",
  blockquote: "Quote",
  undo: "Undo",
  redo: "Redo",
};
const TOGGLES = new Set<EditorCommand>(["bold", "italic", "strike", "code", "heading-2", "heading-3", "bullet-list", "ordered-list", "blockquote"]);

export const DEFAULT_TOOLBAR: (EditorCommand | "|")[] = ["bold", "italic", "strike", "code", "|", "heading-2", "heading-3", "|", "bullet-list", "ordered-list", "blockquote", "|", "undo", "redo"];

export interface RichTextEditorProps {
  /** Initial HTML. The editor is uncontrolled; read changes from `onChange`. */
  defaultValue?: string;
  onChange?: (html: string) => void;
  /** Accessible name of the editing area. */
  label: string;
  placeholder?: string;
  /** Adds a hidden input with this name so the HTML is submitted with the form. */
  name?: string;
  /** Toolbar commands in order; "|" adds a separator. */
  toolbar?: (EditorCommand | "|")[];
  labels?: Partial<Record<EditorCommand, string>>;
  height?: string;
  className?: string;
  onReady?: (editor: MountedEditor["editor"]) => void;
}

/** A Tiptap editor with a keyboard-friendly toolbar (one tab stop, arrow keys between buttons). */
export function RichTextEditor({ defaultValue = "", onChange, label, placeholder, name, toolbar = DEFAULT_TOOLBAR, labels, height, className, onReady }: RichTextEditorProps) {
  const root = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onChange, onReady });
  handlers.current = { onChange, onReady };
  const toolbarId = useId();
  useEffect(() => {
    let mounted: MountedEditor | null = null;
    let cancelled = false;
    void import("./editor.ts").then(async ({ mountEditor }) => {
      if (cancelled || !root.current) return;
      mounted = await mountEditor(root.current, {
        content: defaultValue,
        label,
        ...(placeholder ? { placeholder } : {}),
        onUpdate: (html) => handlers.current.onChange?.(html),
      });
      if (cancelled) mounted.destroy();
      else handlers.current.onReady?.(mounted.editor);
    });
    return () => {
      cancelled = true;
      mounted?.destroy();
    };
    // Mount once; the editor owns its content after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  let first = true;
  return (
    <div ref={root} className={cx("mi-editor", className)} style={height ? ({ "--mi-editor-height": height } as CSSProperties) : undefined}>
      <div data-part="toolbar" role="toolbar" aria-label={`${label} formatting`} aria-controls={toolbarId}>
        {toolbar.map((cmd, i) => {
          if (cmd === "|") return <span key={`sep-${i}`} role="separator" aria-orientation="vertical" />;
          const text = labels?.[cmd] ?? COMMAND_LABELS[cmd];
          const tabIndex = first ? 0 : -1;
          first = false;
          return (
            <button key={cmd} type="button" data-command={cmd} aria-label={text} title={text} tabIndex={tabIndex} aria-pressed={TOGGLES.has(cmd) ? "false" : undefined}>
              <LucideIcon name={cmd} />
            </button>
          );
        })}
      </div>
      <div data-part="content" id={toolbarId} />
      {name && <input type="hidden" name={name} defaultValue={defaultValue} />}
    </div>
  );
}

/* --------------------------------------------------------------- Confetti */

/** Returns a function that bursts confetti in the theme's colors. Resolves false under reduced motion. */
export function useConfetti() {
  return useCallback(async (options: CelebrateOptions = {}) => {
    const { celebrate } = await import("./confetti.ts");
    return celebrate(options);
  }, []);
}

export interface ConfettiButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  intent?: "primary" | "secondary" | "ghost" | "danger";
  particleCount?: number;
  /** Called after the burst; `animated` is false when reduced motion skipped it. */
  onCelebrate?: (animated: boolean) => void;
}

/** A Mitena UI button that celebrates from where it sits. */
export function ConfettiButton({ intent = "primary", particleCount, onCelebrate, onClick, className, children, type = "button", ...rest }: ConfettiButtonProps) {
  const fire = useConfetti();
  return (
    <button
      type={type}
      className={cx("mi-button", className)}
      data-intent={intent}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        const from = event.currentTarget;
        void fire({ from, ...(particleCount ? { particleCount } : {}) }).then((animated) => onCelebrate?.(animated));
      }}
      {...rest}
    >
      <span data-part="label">{children}</span>
    </button>
  );
}

export type { MapMarker, EditorCommand, SortableMessages, CelebrateOptions };
