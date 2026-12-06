import { addMonths, calendarKey, isWithin, monthMatrix, parseISODate, todayISO, type ISODate } from "@mitena-ui/core";
import { bindOnce } from "./registry.ts";

type Teardown = () => void;

const isRtl = (el: Element) => getComputedStyle(el).direction === "rtl";
const chevron = (back: boolean) =>
  `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${back ? "M12.5 4.5 7 10l5.5 5.5" : "M7.5 4.5 13 10l-5.5 5.5"}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/**
 * Carousel. Markup:
 *   <section class="mi-carousel" data-mi-carousel aria-roledescription="carousel" aria-label="…">
 *     <div data-part="track" tabindex="0"><div data-part="slide">…</div>…</div>
 *     <button data-part="prev">…</button><button data-part="next">…</button>
 *     <div data-part="dots"></div>
 *   </section>
 * Dots are generated when the dots container is empty.
 */
export function initCarousels(root: ParentNode): Teardown[] {
  const teardowns: Teardown[] = [];
  root.querySelectorAll<HTMLElement>("[data-mi-carousel]").forEach((carousel) => {
    const t = bindOnce(carousel, "carousel", () => {
      const track = carousel.querySelector<HTMLElement>('[data-part="track"]');
      if (!track) return () => {};
      const slides = () => Array.from(track.querySelectorAll<HTMLElement>(':scope > [data-part="slide"]'));
      const perView = () => Number(getComputedStyle(carousel).getPropertyValue("--mi-carousel-per-view")) || 1;
      const pages = () => Math.max(1, slides().length - perView() + 1);
      const prev = carousel.querySelector<HTMLButtonElement>('[data-part="prev"]');
      const next = carousel.querySelector<HTMLButtonElement>('[data-part="next"]');
      const dotBox = carousel.querySelector<HTMLElement>('[data-part="dots"]');
      let index = 0;

      slides().forEach((slide, i, all) => {
        slide.setAttribute("role", "group");
        slide.setAttribute("aria-roledescription", "slide");
        if (!slide.hasAttribute("aria-label")) slide.setAttribute("aria-label", `${i + 1} / ${all.length}`);
      });
      if (dotBox && !dotBox.children.length) {
        for (let i = 0; i < pages(); i++) {
          const dot = document.createElement("button");
          dot.type = "button";
          dot.setAttribute("aria-label", `${i + 1} / ${pages()}`);
          dot.dataset.index = String(i);
          dotBox.append(dot);
        }
      }

      const goTo = (i: number) => {
        const target = slides()[Math.max(0, Math.min(i, slides().length - 1))];
        if (!target) return;
        const rtl = isRtl(track);
        const a = track.getBoundingClientRect();
        const b = target.getBoundingClientRect();
        const offset = rtl ? a.right - b.right : b.left - a.left;
        track.scrollBy({ left: rtl ? -offset : offset, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      };
      const sync = () => {
        const first = slides()[0];
        const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
        index = first ? Math.round(Math.abs(track.scrollLeft) / (first.offsetWidth + gap || 1)) : 0;
        if (prev) prev.disabled = index <= 0;
        if (next) next.disabled = index >= pages() - 1;
        dotBox?.querySelectorAll("button").forEach((dot, i) => (i === index ? dot.setAttribute("aria-current", "true") : dot.removeAttribute("aria-current")));
      };
      const onPrev = () => goTo(index - 1);
      const onNext = () => goTo(index + 1);
      const onDot = (event: Event) => {
        const dot = (event.target as Element).closest<HTMLElement>("button[data-index]");
        if (dot) goTo(Number(dot.dataset.index));
      };
      const onKey = (event: KeyboardEvent) => {
        const rtl = isRtl(track);
        const step = ({ ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 } as Record<string, number>)[event.key];
        if (step) goTo(index + step);
        else if (event.key === "Home") goTo(0);
        else if (event.key === "End") goTo(pages() - 1);
        else return;
        event.preventDefault();
      };
      sync();
      track.addEventListener("scroll", sync, { passive: true });
      track.addEventListener("keydown", onKey);
      prev?.addEventListener("click", onPrev);
      next?.addEventListener("click", onNext);
      dotBox?.addEventListener("click", onDot);
      return () => {
        track.removeEventListener("scroll", sync);
        track.removeEventListener("keydown", onKey);
        prev?.removeEventListener("click", onPrev);
        next?.removeEventListener("click", onNext);
        dotBox?.removeEventListener("click", onDot);
      };
    });
    if (t) teardowns.push(t);
  });
  return teardowns;
}

export interface CalendarOptions {
  value?: ISODate | null;
  min?: ISODate;
  max?: ISODate;
  weekStart?: number;
  locale?: string;
  onChange?: (value: ISODate) => void;
}

const utc = (iso: ISODate) => {
  const p = parseISODate(iso)!;
  return new Date(Date.UTC(p.year, p.month, p.day));
};

/**
 * Renders an interactive month grid into `el` (a `.mi-calendar`). Used by
 * `initCalendars` and the date picker; returns a teardown.
 */
export function mountCalendar(el: HTMLElement, options: CalendarOptions = {}): Teardown & { setValue(value: ISODate | null): void } {
  const { min, max, weekStart = 1, onChange } = options;
  const lang = options.locale ?? el.closest("[lang]")?.getAttribute("lang") ?? undefined;
  let value: ISODate | null = options.value ?? null;
  let focus: ISODate = value ?? (min && todayISO() < min ? min : todayISO());
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { ...o, timeZone: "UTC" });
  const num = new Intl.NumberFormat(lang);
  const titleId = `${el.id || "mi-cal"}-${Math.random().toString(36).slice(2, 8)}-title`;
  el.classList.add("mi-calendar");

  const render = (moveFocus = false) => {
    const weeks = monthMatrix(focus, weekStart);
    const today = todayISO();
    const prevOff = !!min && addMonths(focus, -1).slice(0, 7) < min.slice(0, 7);
    const nextOff = !!max && addMonths(focus, 1).slice(0, 7) > max.slice(0, 7);
    el.innerHTML = `
      <div data-part="header">
        <button type="button" data-step="-1" aria-label="${el.dataset.labelPrevious ?? "Previous month"}"${prevOff ? " disabled" : ""}>${chevron(true)}</button>
        <p data-part="title" id="${titleId}" aria-live="polite">${fmt({ month: "long", year: "numeric" }).format(utc(focus))}</p>
        <button type="button" data-step="1" aria-label="${el.dataset.labelNext ?? "Next month"}"${nextOff ? " disabled" : ""}>${chevron(false)}</button>
      </div>
      <table role="grid" aria-labelledby="${titleId}">
        <thead><tr>${weeks[0]!.map((d) => `<th scope="col" abbr="${fmt({ weekday: "long" }).format(utc(d.date))}">${fmt({ weekday: "narrow" }).format(utc(d.date))}</th>`).join("")}</tr></thead>
        <tbody>${weeks
          .map(
            (w) =>
              `<tr>${w
                .map(
                  (d) =>
                    `<td><button type="button" data-date="${d.date}" tabindex="${d.date === focus ? 0 : -1}" aria-label="${fmt({ dateStyle: "full" }).format(utc(d.date))}" aria-pressed="${d.date === value}"${d.date === today ? ' aria-current="date" data-today' : ""}${d.inMonth ? "" : " data-outside"}${isWithin(d.date, min, max) ? "" : " disabled"}>${num.format(d.day)}</button></td>`,
                )
                .join("")}</tr>`,
          )
          .join("")}</tbody>
      </table>`;
    if (moveFocus) el.querySelector<HTMLButtonElement>(`button[data-date="${focus}"]`)?.focus();
  };

  const onClick = (event: Event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>("button");
    if (!button || button.disabled) return;
    if (button.dataset.step) {
      focus = addMonths(focus, Number(button.dataset.step));
      render();
    } else if (button.dataset.date) {
      value = focus = button.dataset.date;
      render(true);
      onChange?.(value);
      el.dispatchEvent(new CustomEvent("mi:change", { bubbles: true, detail: { value } }));
    }
  };
  const onKey = (event: KeyboardEvent) => {
    if (!(event.target as Element).closest("table")) return;
    const nextDate = calendarKey({ key: event.key, shiftKey: event.shiftKey, date: focus, dir: isRtl(el) ? "rtl" : "ltr", weekStart });
    if (!nextDate) return;
    event.preventDefault();
    if (!isWithin(nextDate, min, max)) return;
    focus = nextDate;
    render(true);
  };
  render();
  el.addEventListener("click", onClick);
  el.addEventListener("keydown", onKey);
  const teardown = () => {
    el.removeEventListener("click", onClick);
    el.removeEventListener("keydown", onKey);
  };
  return Object.assign(teardown, {
    setValue(v: ISODate | null) {
      value = v;
      if (v) focus = v;
      render();
    },
  });
}

const calendarOptions = (el: HTMLElement): CalendarOptions => ({
  value: el.dataset.value || null,
  min: el.dataset.min || undefined,
  max: el.dataset.max || undefined,
  weekStart: el.dataset.weekStart ? Number(el.dataset.weekStart) : undefined,
  locale: el.dataset.locale || undefined,
});

/**
 * Calendars. Markup: `<div class="mi-calendar" data-mi-calendar data-value="2026-03-10" data-min="…" data-max="…"></div>`.
 * Dispatches `mi:change` with `{ value }`; the grid renders on the client.
 */
export function initCalendars(root: ParentNode): Teardown[] {
  const teardowns: Teardown[] = [];
  root.querySelectorAll<HTMLElement>("[data-mi-calendar]").forEach((el) => {
    const t = bindOnce(el, "calendar", () => mountCalendar(el, { ...calendarOptions(el), onChange: (v) => (el.dataset.value = v) }));
    if (t) teardowns.push(t);
  });
  return teardowns;
}

/**
 * Date pickers. Markup:
 *   <div class="mi-datepicker" data-mi-datepicker data-value="…">
 *     <div class="mi-input-group"><input class="mi-input" readonly aria-label="Check-in"><button class="mi-icon-button" data-part="toggle" aria-label="Choose date">…</button></div>
 *     <input type="hidden" name="checkin">
 *     <div data-part="popover" role="dialog" hidden><div class="mi-calendar"></div></div>
 *   </div>
 */
export function initDatePickers(root: ParentNode): Teardown[] {
  const teardowns: Teardown[] = [];
  root.querySelectorAll<HTMLElement>("[data-mi-datepicker]").forEach((picker) => {
    const t = bindOnce(picker, "datepicker", () => {
      const input = picker.querySelector<HTMLInputElement>(".mi-input");
      const toggle = picker.querySelector<HTMLButtonElement>('[data-part="toggle"]');
      const hidden = picker.querySelector<HTMLInputElement>('input[type="hidden"]');
      const popover = picker.querySelector<HTMLElement>('[data-part="popover"]');
      const host = popover?.querySelector<HTMLElement>(".mi-calendar") ?? popover;
      if (!input || !toggle || !popover || !host) return () => {};
      const opts = calendarOptions(picker);
      const lang = opts.locale ?? picker.closest("[lang]")?.getAttribute("lang") ?? undefined;
      const show = (v: ISODate | null) => {
        input.value = v ? new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeZone: "UTC" }).format(utc(v)) : "";
        if (hidden) hidden.value = v ?? "";
      };
      const setOpen = (open: boolean, returnFocus = false) => {
        popover.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
        if (open) host.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
        else if (returnFocus) toggle.focus();
      };
      const calendar = mountCalendar(host, {
        ...opts,
        onChange: (v) => {
          picker.dataset.value = v;
          show(v);
          setOpen(false, true);
          picker.dispatchEvent(new CustomEvent("mi:change", { bubbles: true, detail: { value: v } }));
        },
      });
      show(opts.value ?? null);
      toggle.setAttribute("aria-haspopup", "dialog");
      if (popover.id) toggle.setAttribute("aria-controls", popover.id);
      setOpen(false);
      const onToggle = () => setOpen(!!popover.hidden);
      const onInput = () => setOpen(true);
      const onKey = (event: KeyboardEvent) => {
        if (event.key === "Escape" && !popover.hidden) {
          event.stopPropagation();
          setOpen(false, true);
        }
      };
      const onDown = (event: PointerEvent) => {
        if (!popover.hidden && !picker.contains(event.target as Node)) setOpen(false);
      };
      toggle.addEventListener("click", onToggle);
      input.addEventListener("click", onInput);
      picker.addEventListener("keydown", onKey);
      document.addEventListener("pointerdown", onDown);
      return () => {
        calendar();
        toggle.removeEventListener("click", onToggle);
        input.removeEventListener("click", onInput);
        picker.removeEventListener("keydown", onKey);
        document.removeEventListener("pointerdown", onDown);
      };
    });
    if (t) teardowns.push(t);
  });
  return teardowns;
}

/**
 * Splitters. Markup:
 *   <div class="mi-splitter" data-mi-splitter style="--mi-split:40%" data-min="20" data-max="80">
 *     <div data-part="pane">…</div>
 *     <div data-part="handle" role="separator" tabindex="0" aria-label="Resize panes"></div>
 *     <div data-part="pane">…</div>
 *   </div>
 * Add data-orientation="vertical" to stack the panes. Dispatches `mi:resize` with `{ size }`.
 */
export function initSplitters(root: ParentNode): Teardown[] {
  const teardowns: Teardown[] = [];
  root.querySelectorAll<HTMLElement>("[data-mi-splitter]").forEach((el) => {
    const t = bindOnce(el, "splitter", () => {
      const handle = el.querySelector<HTMLElement>(':scope > [data-part="handle"]');
      if (!handle) return () => {};
      const vertical = el.dataset.orientation === "vertical";
      const min = Number(el.dataset.min ?? 15);
      const max = Number(el.dataset.max ?? 85);
      const initial = parseFloat(el.style.getPropertyValue("--mi-split")) || 50;
      let size = initial;
      let dragging = false;
      const set = (next: number) => {
        size = Math.round(Math.min(max, Math.max(min, next)) * 10) / 10;
        el.style.setProperty("--mi-split", `${size}%`);
        handle.setAttribute("aria-valuenow", String(size));
        el.dispatchEvent(new CustomEvent("mi:resize", { bubbles: true, detail: { size } }));
      };
      handle.setAttribute("role", "separator");
      handle.tabIndex = 0;
      handle.setAttribute("aria-orientation", vertical ? "horizontal" : "vertical");
      handle.setAttribute("aria-valuemin", String(min));
      handle.setAttribute("aria-valuemax", String(max));
      set(initial);
      const onKey = (event: KeyboardEvent) => {
        const step = event.shiftKey ? 10 : 2;
        const rtl = isRtl(el);
        const keys: Record<string, number> = vertical ? { ArrowUp: -step, ArrowDown: step } : { ArrowLeft: rtl ? step : -step, ArrowRight: rtl ? -step : step };
        if (event.key in keys) set(size + keys[event.key]!);
        else if (event.key === "Home") set(min);
        else if (event.key === "End") set(max);
        else return;
        event.preventDefault();
      };
      const onDown = (event: PointerEvent) => {
        dragging = true;
        handle.dataset.dragging = "";
        handle.setPointerCapture?.(event.pointerId);
      };
      const onMove = (event: PointerEvent) => {
        if (!dragging) return;
        const box = el.getBoundingClientRect();
        if (vertical) set(((event.clientY - box.top) / box.height) * 100);
        else set(((isRtl(el) ? box.right - event.clientX : event.clientX - box.left) / box.width) * 100);
      };
      const onUp = () => {
        dragging = false;
        delete handle.dataset.dragging;
      };
      const onDbl = () => set(initial);
      handle.addEventListener("keydown", onKey);
      handle.addEventListener("pointerdown", onDown);
      handle.addEventListener("pointermove", onMove);
      handle.addEventListener("pointerup", onUp);
      handle.addEventListener("pointercancel", onUp);
      handle.addEventListener("dblclick", onDbl);
      return () => {
        handle.removeEventListener("keydown", onKey);
        handle.removeEventListener("pointerdown", onDown);
        handle.removeEventListener("pointermove", onMove);
        handle.removeEventListener("pointerup", onUp);
        handle.removeEventListener("pointercancel", onUp);
        handle.removeEventListener("dblclick", onDbl);
      };
    });
    if (t) teardowns.push(t);
  });
  return teardowns;
}

/**
 * Scrollspy navigation. Markup:
 *   <nav class="mi-scrollspy" data-mi-scrollspy data-offset="96" aria-label="On this page">
 *     <ul><li><a href="#intro">Intro</a></li>…</ul>
 *   </nav>
 * Add data-root="#scroller" when the sections scroll inside an element.
 * Marks the link of the section in view with aria-current="location".
 */
export function initScrollspies(root: ParentNode): Teardown[] {
  const teardowns: Teardown[] = [];
  root.querySelectorAll<HTMLElement>("[data-mi-scrollspy]").forEach((nav) => {
    const t = bindOnce(nav, "scrollspy", () => {
      const doc = nav.ownerDocument;
      const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
      const pairs = links.map((a) => [a, doc.getElementById(decodeURIComponent(a.hash.slice(1)))] as const).filter((p): p is readonly [HTMLAnchorElement, HTMLElement] => !!p[1]);
      if (!pairs.length) return () => {};
      const offset = Number(nav.dataset.offset ?? 96);
      const scroller = nav.dataset.root ? doc.querySelector<HTMLElement>(nav.dataset.root) : null;
      const pick = () => {
        const top = scroller ? scroller.getBoundingClientRect().top : 0;
        const de = doc.documentElement;
        const atEnd = scroller
          ? scroller.scrollHeight > scroller.clientHeight && scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
          : de.scrollHeight > window.innerHeight && window.innerHeight + window.scrollY >= de.scrollHeight - 2;
        let current = pairs[0]![0];
        for (const [a, section] of pairs) if (section.getBoundingClientRect().top - top <= offset) current = a;
        if (atEnd) current = pairs[pairs.length - 1]![0];
        for (const [a] of pairs) (a === current ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"));
      };
      const target: HTMLElement | Window = scroller ?? window;
      pick();
      target.addEventListener("scroll", pick, { passive: true });
      window.addEventListener("resize", pick);
      return () => {
        target.removeEventListener("scroll", pick);
        window.removeEventListener("resize", pick);
      };
    });
    if (t) teardowns.push(t);
  });
  return teardowns;
}

/**
 * Mega menus. Markup:
 *   <nav class="mi-megamenu" data-mi-megamenu aria-label="Main">
 *     <div data-part="item">
 *       <button type="button" data-part="trigger" aria-expanded="false" aria-controls="products">Products</button>
 *       <div id="products" data-part="panel" hidden>…links…</div>
 *     </div>
 *   </nav>
 * One panel opens at a time; Escape, outside clicks and focus leaving close it.
 */
export function initMegaMenus(root: ParentNode): Teardown[] {
  const teardowns: Teardown[] = [];
  root.querySelectorAll<HTMLElement>("[data-mi-megamenu]").forEach((nav) => {
    const t = bindOnce(nav, "megamenu", () => {
      const doc = nav.ownerDocument;
      const triggers = Array.from(nav.querySelectorAll<HTMLButtonElement>('[data-part="trigger"]'));
      const panelOf = (b: HTMLElement) => doc.getElementById(b.getAttribute("aria-controls") ?? "");
      const close = (returnFocus?: HTMLElement) => {
        for (const b of triggers) {
          b.setAttribute("aria-expanded", "false");
          const p = panelOf(b);
          if (p) p.hidden = true;
        }
        returnFocus?.focus();
      };
      const open = (b: HTMLButtonElement) => {
        close();
        b.setAttribute("aria-expanded", "true");
        const p = panelOf(b);
        if (p) p.hidden = false;
      };
      close();
      const onClick = (event: Event) => {
        const b = (event.target as Element).closest<HTMLButtonElement>('[data-part="trigger"]');
        if (b && nav.contains(b)) return b.getAttribute("aria-expanded") === "true" ? close() : open(b);
        if ((event.target as Element).closest('[data-part="panel"] a')) close();
      };
      const onKey = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;
        const b = triggers.find((x) => x.getAttribute("aria-expanded") === "true");
        if (!b) return;
        event.stopPropagation();
        close(b);
      };
      const onDown = (event: PointerEvent) => {
        if (!nav.contains(event.target as Node)) close();
      };
      const onFocus = (event: FocusEvent) => {
        if (event.target instanceof Node && !nav.contains(event.target)) close();
      };
      nav.addEventListener("click", onClick);
      nav.addEventListener("keydown", onKey);
      doc.addEventListener("pointerdown", onDown);
      doc.addEventListener("focusin", onFocus);
      return () => {
        nav.removeEventListener("click", onClick);
        nav.removeEventListener("keydown", onKey);
        doc.removeEventListener("pointerdown", onDown);
        doc.removeEventListener("focusin", onFocus);
      };
    });
    if (t) teardowns.push(t);
  });
  return teardowns;
}
