import { computeAtPoint, computeFloating, rovingIndex, type Placement } from "@mitena-ui/core";
import { getFocusable } from "./focus.ts";
import { bindOnce } from "./registry.ts";

type Teardown = () => void;

const isRtl = (el: Element) => getComputedStyle(el).direction === "rtl";
const viewport = (doc: Document) => ({ width: doc.documentElement.clientWidth || window.innerWidth, height: doc.documentElement.clientHeight || window.innerHeight });

/* ------------------------------------------------------------ context menu */

/**
 * Context menu. Markup:
 *   <div class="mi-context-target" data-mi-context-menu tabindex="0" aria-describedby="hint">
 *     …content…
 *     <div class="mi-context-menu" role="menu" aria-label="File actions" hidden>
 *       <button role="menuitem" data-value="copy"><span data-part="icon">…</span><span data-part="label">Copy</span><kbd data-part="shortcut">Ctrl C</kbd></button>
 *       <button role="menuitemcheckbox" aria-checked="true">…</button>
 *       <div role="separator"></div>
 *     </div>
 *   </div>
 * Opens on right-click, long-press (touch), Shift+F10 and the ContextMenu key.
 * Arrow keys, Home/End and typing a letter move between items; Escape closes
 * and returns focus. Fires `mi:select` with `{ value, checked? }`.
 */
export function initContextMenus(root: ParentNode): Teardown[] {
  const out: Teardown[] = [];
  root.querySelectorAll<HTMLElement>("[data-mi-context-menu]").forEach((target) => {
    const t = bindOnce(target, "context-menu", () => {
      const doc = target.ownerDocument;
      const menu = target.querySelector<HTMLElement>(":scope > .mi-context-menu, :scope > [role=menu]");
      if (!menu) return () => {};
      let returnTo: HTMLElement | null = null;
      let pressTimer: ReturnType<typeof setTimeout> | undefined;
      const items = () => Array.from(menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')).filter((i) => !i.hasAttribute("disabled") && i.getAttribute("aria-disabled") !== "true");
      menu.hidden = true;
      menu.querySelectorAll<HTMLElement>('[role^="menuitem"]').forEach((i) => (i.tabIndex = -1));
      const close = (refocus = true) => {
        if (menu.hidden) return;
        menu.hidden = true;
        target.removeAttribute("data-open");
        if (refocus) (returnTo ?? target).focus({ preventScroll: true });
      };
      const open = (point: { x: number; y: number }) => {
        returnTo = doc.activeElement instanceof HTMLElement && target.contains(doc.activeElement) ? doc.activeElement : target;
        menu.hidden = false;
        target.setAttribute("data-open", "");
        const rect = menu.getBoundingClientRect();
        const { x, y } = computeAtPoint(point, { width: rect.width, height: rect.height }, viewport(doc), { rtl: isRtl(target) });
        menu.style.setProperty("--_x", `${x}px`);
        menu.style.setProperty("--_y", `${y}px`);
        items()[0]?.focus({ preventScroll: true });
      };
      const onContext = (event: MouseEvent) => {
        if (menu.contains(event.target as Node)) return event.preventDefault();
        event.preventDefault();
        open({ x: event.clientX, y: event.clientY });
      };
      const onTargetKey = (event: KeyboardEvent) => {
        if (menu.contains(event.target as Node)) return;
        if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
          event.preventDefault();
          const r = (event.target as HTMLElement).getBoundingClientRect();
          open({ x: r.left + Math.min(24, r.width / 2), y: r.top + Math.min(24, r.height / 2) });
        }
      };
      const onTouchStart = (event: PointerEvent) => {
        if (event.pointerType !== "touch") return;
        const point = { x: event.clientX, y: event.clientY };
        pressTimer = setTimeout(() => open(point), 550);
      };
      const cancelPress = () => clearTimeout(pressTimer);
      const onMenuKey = (event: KeyboardEvent) => {
        const list = items();
        const current = list.indexOf(event.target as HTMLElement);
        if (event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          return close();
        }
        if (event.key === "Tab") {
          event.preventDefault();
          return close();
        }
        if (event.key.length === 1 && /\S/.test(event.key)) {
          const k = event.key.toLowerCase();
          const order = [...list.slice(current + 1), ...list.slice(0, current + 1)];
          order.find((i) => (i.querySelector('[data-part="label"]')?.textContent ?? i.textContent ?? "").trim().toLowerCase().startsWith(k))?.focus();
          return;
        }
        const next = rovingIndex({ key: event.key, current, count: list.length, orientation: "vertical" });
        if (next !== null) {
          event.preventDefault();
          list[next]!.focus();
        }
      };
      const onMenuClick = (event: Event) => {
        const item = (event.target as Element).closest<HTMLElement>('[role^="menuitem"]');
        if (!item || item.hasAttribute("disabled") || item.getAttribute("aria-disabled") === "true") return;
        const role = item.getAttribute("role");
        let checked: boolean | undefined;
        if (role === "menuitemcheckbox") {
          checked = item.getAttribute("aria-checked") !== "true";
          item.setAttribute("aria-checked", String(checked));
        } else if (role === "menuitemradio") {
          const group = item.closest('[role="group"]') ?? menu;
          group.querySelectorAll('[role="menuitemradio"]').forEach((r) => r.setAttribute("aria-checked", String(r === item)));
          checked = true;
        }
        target.dispatchEvent(new CustomEvent("mi:select", { bubbles: true, detail: { value: item.dataset.value ?? item.textContent?.trim(), checked } }));
        if (!item.matches("a[href]")) close();
      };
      const onDocDown = (event: Event) => {
        if (!menu.hidden && !menu.contains(event.target as Node)) close(false);
      };
      const onScroll = () => close(false);
      const offs: [EventTarget, string, EventListener, AddEventListenerOptions?][] = [
        [target, "contextmenu", onContext as EventListener],
        [target, "keydown", onTargetKey as EventListener],
        [target, "pointerdown", onTouchStart as EventListener],
        [target, "pointerup", cancelPress],
        [target, "pointermove", cancelPress],
        [target, "pointercancel", cancelPress],
        [menu, "keydown", onMenuKey as EventListener],
        [menu, "click", onMenuClick],
        [doc, "pointerdown", onDocDown],
        [window, "resize", onScroll],
        [doc, "scroll", onScroll, { capture: true, passive: true }],
      ];
      offs.forEach(([el, type, fn, opts]) => el.addEventListener(type, fn, opts));
      return () => {
        cancelPress();
        offs.forEach(([el, type, fn, opts]) => el.removeEventListener(type, fn, opts));
      };
    });
    if (t) out.push(t);
  });
  return out;
}

/* ------------------------------------------------------------ popover */

const supportsPopover = () => typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype;

/**
 * Popover: a non-modal dialog anchored to its trigger. Markup:
 *   <button class="mi-button" popovertarget="share" aria-haspopup="dialog" aria-controls="share" aria-expanded="false">Share</button>
 *   <div id="share" class="mi-popover-panel" popover role="dialog" aria-labelledby="share-title" data-placement="bottom-start">
 *     <div data-part="header"><h3 id="share-title" data-part="title">Share</h3><button data-part="close" popovertarget="share" popovertargetaction="hide" aria-label="Close">…</button></div>
 *     <div data-part="body">…</div>
 *   </div>
 * Uses the native Popover API (top layer, light dismiss, Escape) where
 * available, with a scripted fallback. Focus moves into the panel on open and
 * back to the trigger on close; the panel follows the trigger on scroll.
 */
export function initPopovers(root: ParentNode): Teardown[] {
  const out: Teardown[] = [];
  root.querySelectorAll<HTMLElement>(".mi-popover-panel[popover], [data-mi-popover]").forEach((panel) => {
    const t = bindOnce(panel, "popover", () => {
      const doc = panel.ownerDocument;
      const native = supportsPopover() && panel.hasAttribute("popover");
      const triggers = () => Array.from(doc.querySelectorAll<HTMLElement>(`[popovertarget="${panel.id}"]:not([popovertargetaction="hide"]), [data-mi-popover-trigger="${panel.id}"]`));
      const closers = () => Array.from(panel.querySelectorAll<HTMLElement>(`[popovertarget="${panel.id}"][popovertargetaction="hide"], [data-mi-popover-close]`));
      let anchor: HTMLElement | null = null;
      const isOpen = () => panel.hasAttribute("data-open");
      const place = () => {
        if (!anchor || !isOpen()) return;
        const a = anchor.getBoundingClientRect();
        const p = panel.getBoundingClientRect();
        const r = computeFloating({ x: a.left, y: a.top, width: a.width, height: a.height }, { width: p.width, height: p.height }, viewport(doc), {
          placement: (panel.dataset.placement as Placement) || "bottom-start",
          offset: Number(panel.dataset.offset ?? 8),
          rtl: isRtl(anchor),
        });
        panel.style.setProperty("--_x", `${r.x}px`);
        panel.style.setProperty("--_y", `${r.y}px`);
        panel.dataset.side = r.placement.split("-")[0];
      };
      const sync = (open: boolean) => {
        panel.toggleAttribute("data-open", open);
        triggers().forEach((b) => b.setAttribute("aria-expanded", String(open)));
        if (open) {
          place();
          const focusables = getFocusable(panel).filter((el) => !el.matches('[data-part="close"]'));
          (focusables[0] ?? panel).focus({ preventScroll: true });
          panel.dispatchEvent(new CustomEvent("mi:open", { bubbles: true }));
        } else {
          if (panel.contains(doc.activeElement) || doc.activeElement === doc.body) anchor?.focus({ preventScroll: true });
          panel.dispatchEvent(new CustomEvent("mi:close", { bubbles: true }));
        }
      };
      if (!panel.hasAttribute("tabindex")) panel.tabIndex = -1;
      triggers().forEach((b) => {
        b.setAttribute("aria-expanded", "false");
        if (!b.hasAttribute("aria-haspopup")) b.setAttribute("aria-haspopup", "dialog");
        b.setAttribute("aria-controls", panel.id);
      });
      const offs: Teardown[] = [];
      const on = (el: EventTarget, type: string, fn: EventListener, opts?: AddEventListenerOptions) => {
        el.addEventListener(type, fn, opts);
        offs.push(() => el.removeEventListener(type, fn, opts));
      };
      if (native) {
        on(panel, "toggle", ((event: Event & { newState?: string }) => {
          const open = event.newState ? event.newState === "open" : panel.matches(":popover-open");
          sync(open);
        }) as EventListener);
        // Remember which trigger opened it, for placement and focus return.
        triggers().forEach((b) => on(b, "click", () => (anchor = b), { capture: true }));
      } else {
        panel.removeAttribute("popover");
        panel.hidden = true;
        const setOpen = (open: boolean) => {
          panel.hidden = !open;
          sync(open);
        };
        triggers().forEach((b) =>
          on(b, "click", (event) => {
            event.preventDefault();
            anchor = b;
            setOpen(!isOpen());
          }),
        );
        closers().forEach((c) => on(c, "click", (event) => (event.preventDefault(), setOpen(false))));
        on(panel, "keydown", ((event: KeyboardEvent) => {
          if (event.key === "Escape") {
            event.preventDefault();
            setOpen(false);
          }
        }) as EventListener);
        on(doc, "pointerdown", (event) => {
          const t = event.target as Node;
          if (isOpen() && !panel.contains(t) && !triggers().some((b) => b.contains(t))) setOpen(false);
        });
      }
      on(window, "resize", place);
      on(doc, "scroll", place, { capture: true, passive: true });
      return () => offs.forEach((off) => off());
    });
    if (t) out.push(t);
  });
  return out;
}
