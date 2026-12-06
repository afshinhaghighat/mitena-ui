import { acceptsFile, formatBytes, formatTime, matchesQuery, parseTime, passwordRule, passwordStrength, stepValue, type PasswordRule } from "@mitena-ui/core";
import { bindOnce } from "./registry.ts";

type Teardown = () => void;

function each<T extends Element>(root: ParentNode, selector: string, kind: string, setup: (el: T) => Teardown): Teardown[] {
  const out: Teardown[] = [];
  root.querySelectorAll<T>(selector).forEach((el) => {
    const t = bindOnce(el, kind, () => setup(el));
    if (t) out.push(t);
  });
  return out;
}

function listen(target: EventTarget, type: string, handler: EventListenerOrEventListenerObject, options?: AddEventListenerOptions): Teardown {
  target.addEventListener(type, handler, options);
  return () => target.removeEventListener(type, handler, options);
}

const emit = (el: Element, type: string, detail: unknown) => el.dispatchEvent(new CustomEvent(type, { bubbles: true, detail }));

const X_ICON = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';

/* ------------------------------------------------------------ file input */

/**
 * File input with a dropzone and a file list. Markup:
 *   <div class="mi-file-input" data-mi-file-input data-max-size="5000000">
 *     <label class="mi-dropzone"><input type="file" multiple accept=".pdf,image/*"> …</label>
 *     <ul class="mi-upload-list" data-part="files" aria-live="polite"></ul>
 *   </div>
 * Fires `mi:files` with `{ files }` (the accepted files) whenever the list changes.
 */
export function initFileInputs(root: ParentNode): Teardown[] {
  return each<HTMLElement>(root, "[data-mi-file-input]", "file-input", (el) => {
    const input = el.querySelector<HTMLInputElement>('input[type="file"]');
    const zone = el.querySelector<HTMLElement>(".mi-dropzone") ?? el;
    const list = el.querySelector<HTMLElement>('[data-part="files"]');
    if (!input) return () => {};
    const maxSize = Number(el.dataset.maxSize ?? Infinity);
    const locale = el.closest("[lang]")?.getAttribute("lang") ?? "en";
    const removeLabel = el.dataset.removeLabel ?? "Remove";
    const tooBig = el.dataset.tooBigLabel ?? "Too large";
    const wrongType = el.dataset.wrongTypeLabel ?? "File type not allowed";
    let files: File[] = [];

    const render = () => {
      if (!list) return;
      list.replaceChildren(
        ...files.map((file, i) => {
          const error = !acceptsFile(file, input.accept) ? wrongType : file.size > maxSize ? `${tooBig} (${formatBytes(maxSize, locale)} max)` : null;
          const li = el.ownerDocument.createElement("li");
          li.dataset.state = error ? "error" : "complete";
          const ext = (file.name.split(".").pop() ?? "").slice(0, 4);
          li.innerHTML = `<span data-part="icon" aria-hidden="true"></span><span data-part="name"></span><button type="button" class="mi-icon-button" data-size="sm" data-part="remove">${X_ICON}</button><span data-part="detail"></span>`;
          li.querySelector('[data-part="icon"]')!.textContent = ext;
          li.querySelector('[data-part="name"]')!.textContent = file.name;
          li.querySelector('[data-part="detail"]')!.textContent = error ?? formatBytes(file.size, locale);
          const remove = li.querySelector<HTMLButtonElement>('[data-part="remove"]')!;
          remove.setAttribute("aria-label", `${removeLabel} ${file.name}`);
          remove.dataset.index = String(i);
          return li;
        }),
      );
    };
    const sync = () => {
      const ok = files.filter((f) => acceptsFile(f, input.accept) && f.size <= maxSize);
      if (typeof DataTransfer !== "undefined") {
        try {
          const dt = new DataTransfer();
          ok.forEach((f) => dt.items.add(f));
          input.files = dt.files;
        } catch {
          /* older browsers keep the native selection */
        }
      }
      render();
      emit(el, "mi:files", { files: ok });
    };
    const add = (incoming: FileList | File[] | null) => {
      const next = Array.from(incoming ?? []);
      files = input.multiple ? [...files, ...next.filter((n) => !files.some((f) => f.name === n.name && f.size === n.size))] : next.slice(0, 1);
      sync();
    };
    const onChange = () => {
      // The native selection replaces the old one; merge it into our list.
      const picked = Array.from(input.files ?? []);
      if (picked.length) add(picked);
    };
    const onDrag = (event: DragEvent) => {
      event.preventDefault();
      zone.toggleAttribute("data-dragging", event.type === "dragover" || event.type === "dragenter");
    };
    const onDrop = (event: DragEvent) => {
      event.preventDefault();
      zone.removeAttribute("data-dragging");
      if (!input.disabled) add(event.dataTransfer?.files ?? null);
    };
    const onRemove = (event: Event) => {
      const button = (event.target as Element).closest<HTMLButtonElement>('[data-part="remove"]');
      if (!button) return;
      files.splice(Number(button.dataset.index), 1);
      sync();
      input.focus();
    };
    const offs = [
      listen(input, "change", onChange),
      ...["dragenter", "dragover", "dragleave"].map((t) => listen(zone, t, onDrag as EventListener)),
      listen(zone, "drop", onDrop as EventListener),
    ];
    if (list) offs.push(listen(list, "click", onRemove));
    return () => offs.forEach((off) => off());
  });
}

/* ------------------------------------------------------------ range slider */

/** Fill percentage of a range input's value, for the track gradient. */
export function rangeFill(input: HTMLInputElement): string {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const pct = max === min ? 0 : ((Number(input.value) - min) / (max - min)) * 100;
  return `${Math.min(100, Math.max(0, pct))}%`;
}

/**
 * Range slider with a filled track and a live value. Markup:
 *   <div class="mi-range" data-mi-range data-suffix="%">
 *     <div data-part="header"><label for="vol">Volume</label><output for="vol">40%</output></div>
 *     <input id="vol" class="mi-range-input" type="range" min="0" max="100" value="40">
 *   </div>
 */
export function initRangeSliders(root: ParentNode): Teardown[] {
  return each<HTMLElement>(root, "[data-mi-range]", "range", (el) => {
    const input = el.querySelector<HTMLInputElement>('input[type="range"]');
    const output = el.querySelector("output");
    if (!input) return () => {};
    const prefix = el.dataset.prefix ?? "";
    const suffix = el.dataset.suffix ?? "";
    const update = () => {
      input.style.setProperty("--_fill", rangeFill(input));
      const text = `${prefix}${input.value}${suffix}`;
      if (output) output.textContent = text;
      if (prefix || suffix) input.setAttribute("aria-valuetext", text);
    };
    update();
    return listen(input, "input", update);
  });
}

/* ------------------------------------------------------------ color picker */

/** Normalizes "#abc", "abc" or "#AABBCC" to "#aabbcc"; returns null for anything else. */
export function normalizeHex(value: string): string | null {
  const v = value.trim().replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{3}$/.test(v)) return `#${[...v].map((c) => c + c).join("")}`;
  if (/^[0-9a-f]{6}$/.test(v)) return `#${v}`;
  return null;
}

/**
 * Color picker: native color input, hex field and preset swatches kept in sync. Markup:
 *   <div class="mi-color-picker" data-mi-color-picker>
 *     <div class="mi-input-group">
 *       <label data-part="swatch"><input type="color" name="brand" value="#155dfc" aria-label="Pick a color"></label>
 *       <input class="mi-input" data-part="hex" value="#155dfc" aria-label="Hex value">
 *     </div>
 *     <div data-part="swatches"><button type="button" data-color="#155dfc" aria-label="Azure"></button>…</div>
 *   </div>
 * Fires `mi:color` with `{ value }`.
 */
export function initColorPickers(root: ParentNode): Teardown[] {
  return each<HTMLElement>(root, "[data-mi-color-picker]", "color-picker", (el) => {
    const native = el.querySelector<HTMLInputElement>('input[type="color"]');
    const hex = el.querySelector<HTMLInputElement>('[data-part="hex"]');
    const swatch = el.querySelector<HTMLElement>('[data-part="swatch"]');
    const presets = Array.from(el.querySelectorAll<HTMLButtonElement>("[data-color]"));
    presets.forEach((b) => b.style.setProperty("--_color", b.dataset.color!));
    const set = (value: string, from?: Element) => {
      if (native && from !== native) native.value = value;
      if (hex && from !== hex) {
        hex.value = value;
        hex.removeAttribute("aria-invalid");
      }
      swatch?.style.setProperty("--_color", value);
      presets.forEach((b) => b.setAttribute("aria-pressed", String(normalizeHex(b.dataset.color!) === value)));
      emit(el, "mi:color", { value });
    };
    set(normalizeHex(native?.value ?? hex?.value ?? "#000000") ?? "#000000");
    const offs: Teardown[] = [];
    if (native) offs.push(listen(native, "input", () => set(native.value, native)));
    if (hex) {
      offs.push(listen(hex, "input", () => {
        const v = normalizeHex(hex.value);
        if (v && hex.value.replace("#", "").length === 6) set(v, hex);
      }));
      offs.push(listen(hex, "change", () => {
        const v = normalizeHex(hex.value);
        if (v) set(v);
        else hex.setAttribute("aria-invalid", "true");
      }));
    }
    offs.push(listen(el, "click", (event) => {
      const b = (event.target as Element).closest<HTMLButtonElement>("[data-color]");
      if (b) set(normalizeHex(b.dataset.color!) ?? b.dataset.color!);
    }));
    return () => offs.forEach((off) => off());
  });
}

/* ------------------------------------------------------------ number input */

/**
 * Number input with − and + buttons. Markup:
 *   <div class="mi-number-input" data-mi-number-input>
 *     <button type="button" data-part="decrement" aria-label="Decrease">−</button>
 *     <input class="mi-input" type="number" min="0" max="10" step="1" value="1" aria-label="Guests">
 *     <button type="button" data-part="increment" aria-label="Increase">+</button>
 *   </div>
 * Buttons disable themselves at min and max; holding a button repeats.
 */
export function initNumberInputs(root: ParentNode): Teardown[] {
  return each<HTMLElement>(root, "[data-mi-number-input]", "number-input", (el) => {
    const input = el.querySelector<HTMLInputElement>("input");
    const dec = el.querySelector<HTMLButtonElement>('[data-part="decrement"]');
    const inc = el.querySelector<HTMLButtonElement>('[data-part="increment"]');
    if (!input) return () => {};
    const opts = () => ({ min: input.min === "" ? -Infinity : Number(input.min), max: input.max === "" ? Infinity : Number(input.max), step: Number(input.step) || 1 });
    const refresh = () => {
      const { min, max } = opts();
      const v = Number(input.value);
      if (dec) dec.disabled = input.disabled || (input.value !== "" && v <= min);
      if (inc) inc.disabled = input.disabled || (input.value !== "" && v >= max);
    };
    const bump = (direction: 1 | -1) => {
      const next = stepValue(input.value === "" ? NaN : Number(input.value), direction, opts());
      if (String(next) === input.value) return;
      input.value = String(next);
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
      refresh();
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => clearTimeout(timer);
    const hold = (direction: 1 | -1) => (event: PointerEvent) => {
      if (event.button !== 0) return;
      event.preventDefault();
      bump(direction);
      const repeat = (delay: number) => {
        timer = setTimeout(() => {
          bump(direction);
          repeat(Math.max(40, delay * 0.8));
        }, delay);
      };
      repeat(400);
    };
    const click = (direction: 1 | -1) => (event: MouseEvent) => {
      // Keyboard activation (detail 0); pointer presses are handled by `hold`.
      if (event.detail === 0) bump(direction);
    };
    refresh();
    const offs = [listen(input, "input", refresh), listen(el.ownerDocument, "pointerup", stop), listen(el.ownerDocument, "pointercancel", stop)];
    if (dec) offs.push(listen(dec, "pointerdown", hold(-1) as EventListener), listen(dec, "click", click(-1) as EventListener), listen(dec, "pointerleave", stop));
    if (inc) offs.push(listen(inc, "pointerdown", hold(1) as EventListener), listen(inc, "click", click(1) as EventListener), listen(inc, "pointerleave", stop));
    return () => {
      stop();
      offs.forEach((off) => off());
    };
  });
}

/* ------------------------------------------------------------ passwords */

const EYE = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z"/><circle cx="10" cy="10" r="2.5"/></svg>';
const EYE_OFF = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10z"/><circle cx="10" cy="10" r="2.5"/><path d="M3 17L17 3" stroke-linecap="round"/></svg>';

/**
 * Show or hide a password. Markup:
 *   <input id="pw" type="password" class="mi-input">
 *   <button type="button" class="mi-icon-button" data-mi-password-toggle aria-controls="pw" aria-label="Show password">…</button>
 * Optional data-show-label / data-hide-label override the English labels.
 */
export function initPasswordToggles(root: ParentNode): Teardown[] {
  return each<HTMLButtonElement>(root, "[data-mi-password-toggle]", "password-toggle", (button) => {
    const input = () => button.ownerDocument.getElementById(button.getAttribute("aria-controls") ?? "") as HTMLInputElement | null;
    const show = button.dataset.showLabel ?? "Show password";
    const hide = button.dataset.hideLabel ?? "Hide password";
    const sync = (visible: boolean) => {
      button.setAttribute("aria-pressed", String(visible));
      button.setAttribute("aria-label", visible ? hide : show);
      if (button.querySelector("svg") || !button.textContent?.trim()) button.innerHTML = visible ? EYE_OFF : EYE;
    };
    sync(input()?.type === "text");
    return listen(button, "click", () => {
      const el = input();
      if (!el) return;
      const visible = el.type === "password";
      el.type = visible ? "text" : "password";
      sync(visible);
    });
  });
}

/**
 * Strength meter and rule checklist for a new password. Markup:
 *   <div class="mi-strong-password" data-mi-strong-password>
 *     <input type="password" class="mi-input" autocomplete="new-password">
 *     <div data-part="meter" aria-hidden="true"><span></span><span></span><span></span><span></span></div>
 *     <p data-part="level" aria-live="polite"></p>
 *     <ul data-part="rules"><li data-rule="min:12">At least 12 characters</li><li data-rule="upper">…</li></ul>
 *   </div>
 * Rules: min:N, upper, lower, number, symbol. data-levels="Weak,Fair,Good,Strong" relabels the levels.
 */
export function initStrongPasswords(root: ParentNode): Teardown[] {
  return each<HTMLElement>(root, "[data-mi-strong-password]", "strong-password", (el) => {
    const input = el.querySelector<HTMLInputElement>('input[type="password"], input[data-part="password"]');
    const level = el.querySelector<HTMLElement>('[data-part="level"]');
    const items = Array.from(el.querySelectorAll<HTMLElement>("[data-rule]"));
    if (!input) return () => {};
    const rules: PasswordRule[] = items.map((li) => passwordRule(li.dataset.rule!, li.textContent?.trim()));
    const labels = (el.dataset.levels ?? "Weak,Fair,Good,Strong").split(",");
    const prefix = el.dataset.levelPrefix ?? "Strength:";
    const update = () => {
      const result = passwordStrength(input.value, rules.length ? rules : undefined);
      el.dataset.level = result.level;
      items.forEach((li) => (li.dataset.met = String(result.passed.includes(li.dataset.rule!))));
      if (level) level.innerHTML = result.score ? `${prefix} <strong></strong>` : "";
      const strong = level?.querySelector("strong");
      if (strong) strong.textContent = labels[result.score - 1] ?? "";
      emit(el, "mi:strength", result);
    };
    update();
    return listen(input, "input", update);
  });
}

/* ------------------------------------------------------------ character count */

/**
 * Live character count for an input or textarea. Markup:
 *   <div class="mi-field" data-mi-character-count data-max="280">
 *     <label for="bio">Bio</label><textarea id="bio" class="mi-textarea"></textarea>
 *     <p class="mi-character-count" data-part="count"></p>
 *   </div>
 * The visible count updates on every keystroke; screen readers hear a polite
 * update only near the limit (data-warn, default 20 left) or past it.
 */
export function initCharacterCounts(root: ParentNode): Teardown[] {
  return each<HTMLElement>(root, "[data-mi-character-count]", "character-count", (el) => {
    const field = el.querySelector<HTMLInputElement | HTMLTextAreaElement>("textarea, input");
    const count = el.querySelector<HTMLElement>('[data-part="count"]');
    if (!field || !count) return () => {};
    const max = Number(el.dataset.max ?? field.maxLength);
    const warn = Number(el.dataset.warn ?? 20);
    const leftLabel = el.dataset.leftLabel ?? "characters left";
    const overLabel = el.dataset.overLabel ?? "characters over the limit";
    count.innerHTML = '<span aria-hidden="true"></span><span class="mi-visually-hidden" aria-live="polite"></span>';
    const visible = count.firstElementChild as HTMLElement;
    const live = count.lastElementChild as HTMLElement;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      const used = [...field.value].length;
      const left = max - used;
      visible.textContent = Number.isFinite(max) && max > 0 ? `${used} / ${max}` : String(used);
      const state = left < 0 ? "over" : left <= warn ? "near" : "ok";
      el.dataset.state = state;
      count.dataset.state = state;
      if (state === "over") field.setAttribute("aria-invalid", "true");
      else if (field.dataset.miCountInvalid !== undefined || field.getAttribute("aria-invalid") === "true") field.removeAttribute("aria-invalid");
      if (state === "over") field.dataset.miCountInvalid = "";
      else delete field.dataset.miCountInvalid;
      clearTimeout(timer);
      timer = setTimeout(() => {
        live.textContent = state === "ok" ? "" : left < 0 ? `${-left} ${overLabel}` : `${left} ${leftLabel}`;
      }, 500);
    };
    update();
    const off = listen(field, "input", update);
    return () => {
      clearTimeout(timer);
      off();
    };
  });
}

/* ------------------------------------------------------------ PIN input */

/**
 * One-time code / PIN entry. Markup:
 *   <div class="mi-pin-input" data-mi-pin-input role="group" aria-label="Verification code">
 *     <input class="mi-input" inputmode="numeric" autocomplete="one-time-code" aria-label="Digit 1 of 6"> × 6
 *     <input type="hidden" name="code">
 *   </div>
 * Typing advances, Backspace goes back, arrows move, and pasting fills every box.
 * data-type="alphanumeric" accepts letters too. Fires `mi:complete` with `{ value }`.
 */
export function initPinInputs(root: ParentNode): Teardown[] {
  return each<HTMLElement>(root, "[data-mi-pin-input]", "pin-input", (el) => {
    const boxes = Array.from(el.querySelectorAll<HTMLInputElement>('input:not([type="hidden"])'));
    const hidden = el.querySelector<HTMLInputElement>('input[type="hidden"]');
    const allowed = el.dataset.type === "alphanumeric" ? /[\p{L}\p{Nd}]/u : /\p{Nd}/u;
    boxes.forEach((b) => {
      b.maxLength = boxes.length;
      b.autocomplete = b.autocomplete || "one-time-code";
    });
    const value = () => boxes.map((b) => b.value).join("");
    const commit = () => {
      boxes.forEach((b) => (b.dataset.prev = b.value));
      const v = value();
      if (hidden) hidden.value = v;
      const complete = boxes.every((b) => b.value);
      el.toggleAttribute("data-complete", complete);
      if (complete) emit(el, "mi:complete", { value: v });
    };
    const fill = (start: number, text: string) => {
      const chars = [...text].filter((c) => allowed.test(c));
      let i = start;
      for (const c of chars) {
        if (i >= boxes.length) break;
        boxes[i]!.value = el.dataset.type === "alphanumeric" ? c.toUpperCase() : c;
        i++;
      }
      boxes[Math.min(i, boxes.length - 1)]!.focus();
      commit();
    };
    const offs: Teardown[] = [];
    boxes.forEach((box, i) => {
      offs.push(
        listen(box, "input", () => {
          const chars = [...box.value].filter((c) => allowed.test(c));
          const prev = box.dataset.prev ?? "";
          box.value = "";
          // One new character typed after an existing one replaces it; longer input (autofill) fills forward.
          if (chars.length === 2 && prev && chars[0]!.toUpperCase() === prev.toUpperCase()) fill(i, chars[1]!);
          else if (chars.length) fill(i, chars.join(""));
          else commit();
        }),
        listen(box, "keydown", ((event: KeyboardEvent) => {
          if (event.key === "Backspace" && !box.value && i > 0) {
            event.preventDefault();
            boxes[i - 1]!.value = "";
            boxes[i - 1]!.focus();
            commit();
          } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            const rtl = getComputedStyle(el).direction === "rtl";
            const delta = (event.key === "ArrowRight") !== rtl ? 1 : -1;
            boxes[Math.max(0, Math.min(boxes.length - 1, i + delta))]!.focus();
            event.preventDefault();
          }
        }) as EventListener),
        listen(box, "paste", ((event: ClipboardEvent) => {
          const text = event.clipboardData?.getData("text") ?? "";
          if (!text) return;
          event.preventDefault();
          fill(i, text);
        }) as EventListener),
        listen(box, "focus", () => box.select()),
      );
    });
    commit();
    return () => offs.forEach((off) => off());
  });
}

/* ------------------------------------------------------------ repeater */

/**
 * Repeating group of fields ("copy markup"). Markup:
 *   <div class="mi-repeater" data-mi-repeater data-max="5">
 *     <div data-part="items"><div data-part="item">…fields… <button data-part="remove">…</button></div></div>
 *     <template data-part="template">…one item, using __index__ in ids and names…</template>
 *     <button type="button" data-part="add">Add another</button>
 *     <p data-part="status" aria-live="polite"></p>
 *   </div>
 * New rows get unique ids, focus moves to their first field, and removing a
 * row moves focus to the previous one. Fires `mi:repeat` with `{ count }`.
 */
export function initRepeaters(root: ParentNode): Teardown[] {
  return each<HTMLElement>(root, "[data-mi-repeater]", "repeater", (el) => {
    const items = el.querySelector<HTMLElement>('[data-part="items"]');
    const add = el.querySelector<HTMLButtonElement>('[data-part="add"]');
    const status = el.querySelector<HTMLElement>('[data-part="status"]');
    if (!items) return () => {};
    const template = el.querySelector<HTMLTemplateElement>('template[data-part="template"]');
    const source = template?.innerHTML ?? items.querySelector('[data-part="item"]')?.outerHTML ?? "";
    const max = Number(el.dataset.max ?? Infinity);
    const min = Number(el.dataset.min ?? 1);
    const addedLabel = el.dataset.addedLabel ?? "Row added";
    const removedLabel = el.dataset.removedLabel ?? "Row removed";
    let counter = items.children.length;
    const rows = () => Array.from(items.querySelectorAll<HTMLElement>(':scope > [data-part="item"]'));
    const refresh = (message?: string) => {
      const n = rows().length;
      rows().forEach((row) => row.querySelectorAll<HTMLButtonElement>('[data-part="remove"]').forEach((b) => (b.disabled = n <= min)));
      if (add) add.disabled = n >= max;
      if (status && message) status.textContent = `${message}. ${n}${Number.isFinite(max) ? ` / ${max}` : ""}`;
      emit(el, "mi:repeat", { count: n });
    };
    const onClick = (event: Event) => {
      const target = event.target as Element;
      const remove = target.closest<HTMLButtonElement>('[data-part="remove"]');
      if (remove && el.contains(remove)) {
        const row = remove.closest<HTMLElement>('[data-part="item"]');
        const all = rows();
        if (!row || all.length <= min) return;
        const prev = all[all.indexOf(row) - 1] ?? all[all.indexOf(row) + 1];
        row.remove();
        prev?.querySelector<HTMLElement>("input, select, textarea")?.focus();
        refresh(removedLabel);
        return;
      }
      if (target.closest('[data-part="add"]') === add && add && rows().length < max) {
        const html = source.replaceAll("__index__", String(counter++));
        const wrap = el.ownerDocument.createElement("div");
        wrap.innerHTML = html.trim();
        const row = wrap.firstElementChild as HTMLElement | null;
        if (!row) return;
        if (!template) {
          row.querySelectorAll<HTMLInputElement>("input, textarea").forEach((f) => (f.value = ""));
          row.querySelectorAll<HTMLElement>("[id]").forEach((n) => {
            const old = n.id;
            n.id = `${old}-${counter}`;
            row.querySelectorAll<HTMLLabelElement>(`label[for="${old}"]`).forEach((l) => (l.htmlFor = n.id));
          });
        }
        items.append(row);
        row.querySelector<HTMLElement>("input, select, textarea")?.focus();
        refresh(addedLabel);
      }
    };
    refresh();
    return listen(el, "click", onClick);
  });
}

/* ------------------------------------------------------------ search box */

/**
 * Search field with a clear button and a keyboard shortcut. Markup:
 *   <div class="mi-search-box" data-mi-search-box data-shortcut="/">
 *     <svg …/><input class="mi-input" type="search" aria-label="Search">
 *     <kbd class="mi-kbd" data-part="shortcut">/</kbd>
 *     <button type="button" data-part="clear" aria-label="Clear search" hidden>…</button>
 *   </div>
 * data-shortcut is "/" or "mod+k" (Ctrl on Windows and Linux, ⌘ on macOS).
 * Escape clears the field.
 */
export function initSearchBoxes(root: ParentNode): Teardown[] {
  return each<HTMLElement>(root, "[data-mi-search-box]", "search-box", (el) => {
    const input = el.querySelector<HTMLInputElement>("input");
    const clear = el.querySelector<HTMLButtonElement>('[data-part="clear"]');
    const hint = el.querySelector<HTMLElement>('[data-part="shortcut"]');
    if (!input) return () => {};
    const shortcut = (el.dataset.shortcut ?? "").toLowerCase();
    const sync = () => {
      const has = input.value.length > 0;
      if (clear) clear.hidden = !has;
      if (hint) hint.hidden = has || el.ownerDocument.activeElement === input;
    };
    const reset = () => {
      input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      sync();
      input.focus();
    };
    const onGlobal = (event: KeyboardEvent) => {
      if (!shortcut || event.defaultPrevented) return;
      const t = event.target as HTMLElement | null;
      const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      const hit = shortcut === "mod+k" ? (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k" : !typing && event.key === shortcut;
      if (!hit || input.disabled || input.closest("[hidden], [inert]")) return;
      event.preventDefault();
      input.focus();
      input.select();
    };
    sync();
    const offs = [
      listen(input, "input", sync),
      listen(input, "focus", sync),
      listen(input, "blur", sync),
      listen(input, "keydown", ((event: KeyboardEvent) => {
        if (event.key === "Escape" && input.value) {
          event.preventDefault();
          reset();
        }
      }) as EventListener),
      listen(el.ownerDocument, "keydown", onGlobal as EventListener),
    ];
    if (clear) offs.push(listen(clear, "click", reset));
    return () => offs.forEach((off) => off());
  });
}

/* ------------------------------------------------------------ combobox */

/**
 * Combobox (ARIA 1.2, list autocomplete). Markup:
 *   <div class="mi-combobox" data-mi-combobox data-name="country" [data-multiple] [data-time]>
 *     <div data-part="control">
 *       <input data-part="input" role="combobox" aria-expanded="false" aria-controls="c-list" aria-autocomplete="list" aria-label="Country">
 *       <button type="button" data-part="toggle" tabindex="-1" aria-label="Show options" aria-controls="c-list" aria-expanded="false">…</button>
 *     </div>
 *     <ul id="c-list" role="listbox" hidden>
 *       <li role="option" id="c-de" data-value="de" aria-selected="false">Germany</li> …
 *       <li data-part="empty" hidden>No results</li>
 *     </ul>
 *   </div>
 * Typing filters, arrows move the active option (aria-activedescendant), Enter
 * picks, Escape closes then clears. With data-multiple, picks become chips and
 * Backspace in an empty field removes the last one. With data-time, typed times
 * such as "930" or "9:30 pm" are accepted. Hidden inputs named data-name carry
 * the value for forms. Fires `mi:change` with `{ value }` (string or string[]).
 */
export function initComboboxes(root: ParentNode): Teardown[] {
  return each<HTMLElement>(root, "[data-mi-combobox]", "combobox", (el) => {
    const doc = el.ownerDocument;
    const input = el.querySelector<HTMLInputElement>('[role="combobox"]');
    const listbox = el.querySelector<HTMLElement>('[role="listbox"]');
    const toggle = el.querySelector<HTMLButtonElement>('[data-part="toggle"]');
    const control = el.querySelector<HTMLElement>('[data-part="control"]');
    const empty = el.querySelector<HTMLElement>('[data-part="empty"]');
    if (!input || !listbox) return () => {};
    const multiple = el.hasAttribute("data-multiple");
    const isTime = el.hasAttribute("data-time");
    const locale = el.closest("[lang]")?.getAttribute("lang") ?? "en";
    const name = el.dataset.name;
    const removeLabel = el.dataset.removeLabel ?? "Remove";
    if (multiple) listbox.setAttribute("aria-multiselectable", "true");
    const options = () => Array.from(listbox.querySelectorAll<HTMLElement>('[role="option"]'));
    const labelOf = (o: HTMLElement) => {
      // The label text without its description line.
      const node = o.querySelector('[data-part="option-label"]') ?? o;
      return Array.from(node.childNodes).filter((n) => !(n instanceof Element && n.matches('[data-part="option-description"], [data-part="option-media"]'))).map((n) => n.textContent).join("").trim();
    };
    const valueOf = (o: HTMLElement) => o.dataset.value ?? labelOf(o);
    let selected: string[] = options().filter((o) => o.getAttribute("aria-selected") === "true").map(valueOf);
    let custom: string | null = null;
    if (!selected.length && el.dataset.value) selected = multiple ? el.dataset.value.split(",") : [el.dataset.value];
    let active: HTMLElement | null = null;

    const visible = () => options().filter((o) => !o.hidden && o.getAttribute("aria-disabled") !== "true");
    const isOpen = () => !listbox.hidden;
    const setActive = (o: HTMLElement | null) => {
      active?.removeAttribute("data-active");
      active = o;
      if (o) {
        o.setAttribute("data-active", "");
        input.setAttribute("aria-activedescendant", o.id);
        o.scrollIntoView?.({ block: "nearest" });
      } else input.removeAttribute("aria-activedescendant");
    };
    const filter = (query: string) => {
      let shown = 0;
      for (const o of options()) {
        const hit = matchesQuery(`${labelOf(o)} ${o.dataset.keywords ?? ""}`, query);
        o.hidden = !hit;
        if (hit) shown++;
      }
      if (empty) empty.hidden = shown > 0;
      if (active?.hidden) setActive(null);
    };
    const open = () => {
      if (isOpen() || input.disabled) return;
      listbox.hidden = false;
      input.setAttribute("aria-expanded", "true");
      toggle?.setAttribute("aria-expanded", "true");
      const current = options().find((o) => !o.hidden && selected.includes(valueOf(o)));
      if (current) setActive(current);
    };
    const close = () => {
      listbox.hidden = true;
      input.setAttribute("aria-expanded", "false");
      toggle?.setAttribute("aria-expanded", "false");
      setActive(null);
    };
    const displayOf = (v: string) => {
      const o = options().find((x) => valueOf(x) === v);
      return o ? labelOf(o) : isTime ? formatTime(v, locale) : v;
    };
    const render = () => {
      for (const o of options()) o.setAttribute("aria-selected", String(selected.includes(valueOf(o))));
      if (name) {
        el.querySelectorAll(`input[type="hidden"][data-mi-generated]`).forEach((n) => n.remove());
        const values = selected.length ? selected : multiple ? [] : [""];
        for (const v of values) {
          const h = doc.createElement("input");
          h.type = "hidden";
          h.name = name;
          h.value = v;
          h.dataset.miGenerated = "";
          el.append(h);
        }
      }
      if (multiple && control) {
        control.querySelectorAll('[data-part="chip"]').forEach((c) => c.remove());
        for (const v of selected) {
          const chip = doc.createElement("span");
          chip.dataset.part = "chip";
          chip.innerHTML = `<span></span><button type="button" tabindex="-1">${X_ICON}</button>`;
          chip.firstElementChild!.textContent = displayOf(v);
          const b = chip.querySelector("button")!;
          b.setAttribute("aria-label", `${removeLabel} ${displayOf(v)}`);
          b.dataset.value = v;
          control.insertBefore(chip, input);
        }
      } else if (!multiple) {
        input.value = selected[0] ? displayOf(selected[0]) : custom ?? "";
      }
    };
    const change = () => {
      render();
      emit(el, "mi:change", { value: multiple ? [...selected] : selected[0] ?? "" });
    };
    const pick = (o: HTMLElement) => {
      if (o.getAttribute("aria-disabled") === "true") return;
      const v = valueOf(o);
      custom = null;
      if (multiple) {
        selected = selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v];
        input.value = "";
        filter("");
        setActive(o);
      } else {
        selected = [v];
        close();
      }
      change();
    };
    const commitTyped = () => {
      if (multiple) {
        input.value = "";
        filter("");
        return;
      }
      const typed = input.value.trim();
      if (!typed) {
        if (selected.length) {
          selected = [];
          change();
        }
        return;
      }
      if (isTime) {
        const t = parseTime(typed);
        if (t) {
          selected = [t];
          change();
          return;
        }
      }
      const exact = options().find((o) => labelOf(o).toLowerCase() === typed.toLowerCase());
      if (exact) {
        selected = [valueOf(exact)];
        change();
      } else render();
    };
    const move = (delta: number) => {
      const list = visible();
      if (!list.length) return;
      const i = active ? list.indexOf(active) : -1;
      const next = i < 0 ? (delta > 0 ? 0 : list.length - 1) : (i + delta + list.length) % list.length;
      setActive(list[next]!);
    };

    const onInput = () => {
      filter(input.value);
      open();
      const first = visible()[0];
      setActive(input.value ? first ?? null : null);
    };
    const onKey = (event: KeyboardEvent) => {
      switch (event.key) {
        case "ArrowDown":
          event.preventDefault();
          if (!isOpen()) open();
          if (event.altKey) return;
          move(1);
          break;
        case "ArrowUp":
          event.preventDefault();
          if (!isOpen()) open();
          move(-1);
          break;
        case "Enter":
          if (isOpen() && active) {
            event.preventDefault();
            pick(active);
          } else if (input.value) {
            event.preventDefault();
            commitTyped();
            close();
          }
          break;
        case "Escape":
          if (isOpen()) {
            event.preventDefault();
            close();
            if (!multiple) render();
          } else if (input.value) {
            event.preventDefault();
            input.value = "";
            filter("");
          }
          break;
        case "Backspace":
          if (multiple && !input.value && selected.length) {
            selected = selected.slice(0, -1);
            change();
          }
          break;
        case "Tab":
          if (isOpen()) close();
          break;
      }
    };
    const onListDown = (event: Event) => event.preventDefault(); // keep focus in the input
    const onListClick = (event: Event) => {
      const o = (event.target as Element).closest<HTMLElement>('[role="option"]');
      if (o) pick(o);
    };
    const onListMove = (event: Event) => {
      const o = (event.target as Element).closest<HTMLElement>('[role="option"]');
      if (o && o !== active && !o.hidden && o.getAttribute("aria-disabled") !== "true") setActive(o);
    };
    const onToggle = () => {
      if (isOpen()) close();
      else {
        filter("");
        open();
      }
      input.focus();
    };
    const onControlClick = (event: Event) => {
      const chip = (event.target as Element).closest<HTMLButtonElement>('[data-part="chip"] button');
      if (chip) {
        selected = selected.filter((v) => v !== chip.dataset.value);
        change();
        input.focus();
        return;
      }
      if (event.target === control) input.focus();
    };
    const onFocusOut = (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && el.contains(event.relatedTarget)) return;
      if (isOpen()) close();
      if (input.value || !multiple) commitTyped();
      filter("");
    };

    // Give options ids when the markup leaves them out.
    const base = listbox.id || (listbox.id = `mi-cb-${Math.random().toString(36).slice(2, 8)}`);
    options().forEach((o, i) => {
      if (!o.id) o.id = `${base}-${i}`;
    });
    input.setAttribute("aria-controls", base);
    input.setAttribute("autocomplete", "off");
    close();
    render();
    const offs = [
      listen(input, "input", onInput),
      listen(input, "keydown", onKey as EventListener),
      listen(input, "click", () => (isOpen() ? null : (filter(multiple ? input.value : ""), open()))),
      listen(listbox, "mousedown", onListDown),
      listen(listbox, "click", onListClick),
      listen(listbox, "mousemove", onListMove),
      listen(el, "focusout", onFocusOut as EventListener),
    ];
    if (toggle) offs.push(listen(toggle, "mousedown", onListDown), listen(toggle, "click", onToggle));
    if (control) offs.push(listen(control, "mousedown", ((event: MouseEvent) => {
      if ((event.target as Element).closest('[data-part="chip"] button')) event.preventDefault();
    }) as EventListener), listen(control, "click", onControlClick));
    return () => offs.forEach((off) => off());
  });
}
