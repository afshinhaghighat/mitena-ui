import type { Editor } from "@tiptap/core";

export type EditorCommand = "bold" | "italic" | "strike" | "code" | "heading-2" | "heading-3" | "bullet-list" | "ordered-list" | "blockquote" | "undo" | "redo";

export interface EditorOptions {
  /** Initial HTML. Defaults to the content element's current HTML. */
  content?: string;
  placeholder?: string;
  /** Accessible name of the editing area, e.g. "Release notes". */
  label?: string;
  onUpdate?: (html: string) => void;
}

export interface MountedEditor {
  editor: Editor;
  destroy(): void;
}

type Chain = ReturnType<Editor["chain"]>;
const RUN: Record<EditorCommand, (c: Chain) => Chain> = {
  bold: (c) => c.toggleBold(),
  italic: (c) => c.toggleItalic(),
  strike: (c) => c.toggleStrike(),
  code: (c) => c.toggleCode(),
  "heading-2": (c) => c.toggleHeading({ level: 2 }),
  "heading-3": (c) => c.toggleHeading({ level: 3 }),
  "bullet-list": (c) => c.toggleBulletList(),
  "ordered-list": (c) => c.toggleOrderedList(),
  blockquote: (c) => c.toggleBlockquote(),
  undo: (c) => c.undo(),
  redo: (c) => c.redo(),
};
const ACTIVE: Partial<Record<EditorCommand, [string, Record<string, unknown>?]>> = {
  bold: ["bold"],
  italic: ["italic"],
  strike: ["strike"],
  code: ["code"],
  "heading-2": ["heading", { level: 2 }],
  "heading-3": ["heading", { level: 3 }],
  "bullet-list": ["bulletList"],
  "ordered-list": ["orderedList"],
  blockquote: ["blockquote"],
};

/** Applies a toolbar command to an editor. Exported for custom toolbars. */
export function runEditorCommand(editor: Editor, command: EditorCommand): boolean {
  return RUN[command](editor.chain().focus()).run();
}

/** True when the command's mark or node is active at the selection (for aria-pressed). */
export function isCommandActive(editor: Editor, command: EditorCommand): boolean | undefined {
  const a = ACTIVE[command];
  return a ? editor.isActive(a[0], a[1]) : undefined;
}

/**
 * Keyboard support for a toolbar: one tab stop, arrow keys, Home and End
 * move between buttons (WAI-ARIA toolbar pattern).
 */
export function enableToolbarKeys(toolbar: HTMLElement): () => void {
  const buttons = () => Array.from(toolbar.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
  const reset = (active: HTMLElement) => buttons().forEach((b) => (b.tabIndex = b === active ? 0 : -1));
  const first = buttons()[0];
  if (first) reset(first);
  const onKey = (event: KeyboardEvent) => {
    const list = buttons();
    const i = list.indexOf(event.target as HTMLButtonElement);
    if (i < 0) return;
    const rtl = getComputedStyle(toolbar).direction === "rtl";
    const next = event.key === "Home" ? 0 : event.key === "End" ? list.length - 1 : event.key === (rtl ? "ArrowLeft" : "ArrowRight") ? (i + 1) % list.length : event.key === (rtl ? "ArrowRight" : "ArrowLeft") ? (i - 1 + list.length) % list.length : -1;
    if (next < 0) return;
    event.preventDefault();
    reset(list[next]!);
    list[next]!.focus();
  };
  const onFocus = (event: FocusEvent) => {
    if (event.target instanceof HTMLButtonElement) reset(event.target);
  };
  toolbar.addEventListener("keydown", onKey);
  toolbar.addEventListener("focusin", onFocus);
  return () => {
    toolbar.removeEventListener("keydown", onKey);
    toolbar.removeEventListener("focusin", onFocus);
  };
}

/**
 * Rich-text editor on Tiptap (StarterKit + Placeholder, loaded on demand).
 * Markup:
 *   <div class="mi-editor" data-mi-editor>
 *     <div role="toolbar" aria-label="Formatting" data-part="toolbar">
 *       <button type="button" data-command="bold" aria-label="Bold">…</button> …
 *     </div>
 *     <div data-part="content"><p>Initial HTML</p></div>
 *     <input type="hidden" name="notes">
 *   </div>
 */
export async function mountEditor(root: HTMLElement, options: EditorOptions = {}): Promise<MountedEditor> {
  const [{ Editor: TiptapEditor }, { default: StarterKit }, { default: Placeholder }] = await Promise.all([
    import("@tiptap/core"),
    import("@tiptap/starter-kit"),
    import("@tiptap/extension-placeholder"),
  ]);
  const toolbar = root.querySelector<HTMLElement>('[data-part="toolbar"]');
  const mount = root.querySelector<HTMLElement>('[data-part="content"]') ?? root;
  const hidden = root.querySelector<HTMLInputElement>('input[type="hidden"]');
  const content = options.content ?? mount.innerHTML;
  mount.innerHTML = "";
  const label = options.label ?? root.dataset.label ?? "Rich text";
  const editor = new TiptapEditor({
    element: mount,
    content,
    extensions: [StarterKit.configure({ link: false }), Placeholder.configure({ placeholder: options.placeholder ?? root.dataset.placeholder ?? "" })],
    editorProps: { attributes: { class: "mi-editor-content", role: "textbox", "aria-multiline": "true", "aria-label": label } },
  });
  const sync = () => {
    toolbar?.querySelectorAll<HTMLButtonElement>("[data-command]").forEach((b) => {
      const cmd = b.dataset.command as EditorCommand;
      const active = isCommandActive(editor, cmd);
      if (active !== undefined) b.setAttribute("aria-pressed", String(active));
      if (cmd === "undo") b.disabled = !editor.can().undo();
      if (cmd === "redo") b.disabled = !editor.can().redo();
    });
  };
  const onUpdate = () => {
    const html = editor.getHTML();
    if (hidden) hidden.value = html;
    options.onUpdate?.(html);
    root.dispatchEvent(new CustomEvent("mi:change", { bubbles: true, detail: { html } }));
  };
  editor.on("transaction", sync);
  editor.on("update", onUpdate);
  if (hidden) hidden.value = editor.getHTML();
  const onClick = (event: Event) => {
    const b = (event.target as Element).closest<HTMLButtonElement>("[data-command]");
    if (b) runEditorCommand(editor, b.dataset.command as EditorCommand);
  };
  toolbar?.addEventListener("click", onClick);
  const stopKeys = toolbar ? enableToolbarKeys(toolbar) : () => {};
  sync();
  return {
    editor,
    destroy() {
      toolbar?.removeEventListener("click", onClick);
      stopKeys();
      editor.destroy();
    },
  };
}
