import type Sortable from "sortablejs";

export interface SortableOptions {
  /** Called with the new order of `data-id` values and the move. */
  onReorder?: (detail: { order: string[]; from: number; to: number }) => void;
  /** Share items between lists with the same group name. */
  group?: string;
  /** Selector for the drag handle inside each item. Default `[data-part="handle"]`. */
  handle?: string;
  messages?: Partial<SortableMessages>;
}

export interface SortableMessages {
  grabbed: (label: string, position: number, total: number) => string;
  moved: (label: string, position: number, total: number) => string;
  dropped: (label: string, position: number, total: number) => string;
  cancelled: (label: string, position: number, total: number) => string;
}

const EN: SortableMessages = {
  grabbed: (l, p, t) => `${l} picked up, position ${p} of ${t}. Use the arrow keys to move it, Space to drop, Escape to cancel.`,
  moved: (l, p, t) => `${l}, position ${p} of ${t}.`,
  dropped: (l, p, t) => `${l} dropped at position ${p} of ${t}.`,
  cancelled: (l, p, t) => `Move cancelled. ${l} is back at position ${p} of ${t}.`,
};

export interface MountedSortable {
  /** The SortableJS instance, once loaded (pointer dragging). */
  sortable: Sortable | null;
  order(): string[];
  destroy(): void;
}

const labelOf = (item: HTMLElement) => item.dataset.label ?? item.querySelector('[data-part="label"]')?.textContent?.trim() ?? item.textContent?.trim() ?? "";

/**
 * Keyboard reordering for a list, independent of any drag library: Space or
 * Enter on an item's handle picks it up, arrow keys move it, Space drops and
 * Escape puts it back, with every step announced. Alt+Arrow moves in one go.
 */
export function enableKeyboardReorder(list: HTMLElement, options: Pick<SortableOptions, "onReorder" | "handle" | "messages"> = {}): () => void {
  const handleSel = options.handle ?? '[data-part="handle"]';
  const m = { ...EN, ...options.messages };
  const items = () => Array.from(list.children).filter((c): c is HTMLElement => c instanceof HTMLElement);
  const order = () => items().map((i) => i.dataset.id ?? labelOf(i));
  let live = list.parentElement?.querySelector<HTMLElement>(":scope > [data-mi-sortable-live]") ?? null;
  const ownLive = !live;
  if (!live) {
    live = list.ownerDocument.createElement("div");
    live.className = "mi-visually-hidden";
    live.setAttribute("aria-live", "assertive");
    live.dataset.miSortableLive = "";
    list.after(live);
  }
  const say = (text: string) => (live!.textContent = text);
  let grabbed: { item: HTMLElement; start: number } | null = null;
  // Moving a focused node blurs it; ignore that focusout while we move.
  let moving = false;
  const pos = (item: HTMLElement) => items().indexOf(item);
  const move = (item: HTMLElement, to: number) => {
    const all = items();
    const from = all.indexOf(item);
    if (to < 0 || to >= all.length || to === from) return false;
    const ref = all[to]!;
    moving = true;
    try {
      if (to > from) ref.after(item);
      else ref.before(item);
      item.querySelector<HTMLElement>(handleSel)?.focus();
    } finally {
      moving = false;
    }
    return true;
  };
  const finish = (item: HTMLElement, from: number) => {
    const to = pos(item);
    if (to !== from) {
      options.onReorder?.({ order: order(), from, to });
      list.dispatchEvent(new CustomEvent("mi:reorder", { bubbles: true, detail: { order: order(), from, to } }));
    }
  };
  const release = () => {
    if (!grabbed) return;
    grabbed.item.removeAttribute("data-grabbed");
    grabbed.item.querySelector(handleSel)?.setAttribute("aria-pressed", "false");
    grabbed = null;
  };
  const onKey = (event: KeyboardEvent) => {
    const handle = (event.target as Element).closest<HTMLElement>(handleSel);
    if (!handle || !list.contains(handle)) return;
    const item = items().find((i) => i.contains(handle));
    if (!item) return;
    const total = items().length;
    const label = labelOf(item);
    const delta = event.key === "ArrowUp" || event.key === "ArrowLeft" ? -1 : event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : 0;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (grabbed?.item === item) {
        const from = grabbed.start;
        release();
        say(m.dropped(label, pos(item) + 1, total));
        finish(item, from);
      } else {
        release();
        grabbed = { item, start: pos(item) };
        item.setAttribute("data-grabbed", "");
        handle.setAttribute("aria-pressed", "true");
        say(m.grabbed(label, pos(item) + 1, total));
      }
    } else if (delta && (grabbed?.item === item || event.altKey)) {
      event.preventDefault();
      const from = pos(item);
      if (move(item, from + delta)) {
        say(m.moved(label, pos(item) + 1, total));
        if (!grabbed) finish(item, from);
      }
    } else if (event.key === "Escape" && grabbed?.item === item) {
      event.preventDefault();
      const start = grabbed.start;
      move(item, start);
      release();
      say(m.cancelled(label, start + 1, total));
    }
  };
  const onBlur = (event: FocusEvent) => {
    if (moving) return;
    if (grabbed && !list.contains(event.relatedTarget as Node | null)) {
      const from = grabbed.start;
      const item = grabbed.item;
      release();
      finish(item, from);
    }
  };
  items().forEach((i) => i.querySelector(handleSel)?.setAttribute("aria-pressed", "false"));
  list.addEventListener("keydown", onKey);
  list.addEventListener("focusout", onBlur);
  return () => {
    list.removeEventListener("keydown", onKey);
    list.removeEventListener("focusout", onBlur);
    if (ownLive) live?.remove();
  };
}

/**
 * Drag-and-drop sorting with SortableJS (loaded on demand) plus the keyboard
 * layer above, so every reorder is possible without a pointer.
 */
export async function mountSortable(list: HTMLElement, options: SortableOptions = {}): Promise<MountedSortable> {
  const handle = options.handle ?? '[data-part="handle"]';
  const stopKeys = enableKeyboardReorder(list, options);
  const order = () => Array.from(list.children).map((c) => (c as HTMLElement).dataset.id ?? "");
  const { default: SortableJS } = await import("sortablejs");
  const sortable = SortableJS.create(list, {
    handle,
    group: options.group,
    animation: matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : 160,
    ghostClass: "mi-sortable-ghost",
    chosenClass: "mi-sortable-chosen",
    dragClass: "mi-sortable-drag",
    onEnd(evt) {
      if (evt.oldIndex === evt.newIndex && evt.from === evt.to) return;
      const detail = { order: order(), from: evt.oldIndex ?? 0, to: evt.newIndex ?? 0 };
      options.onReorder?.(detail);
      list.dispatchEvent(new CustomEvent("mi:reorder", { bubbles: true, detail }));
    },
  });
  return {
    sortable,
    order,
    destroy() {
      stopKeys();
      sortable.destroy();
    },
  };
}
