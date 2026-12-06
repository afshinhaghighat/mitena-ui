import { computed, defineComponent, h, onBeforeUnmount, onMounted, ref, watch, type PropType } from "vue";
import { dialogContract, resolveVariants, type DismissReason } from "@mitena-ui/core";
import { bindDialogDismiss, closeDialog, openDialog } from "@mitena-ui/dom";
import { IconButton } from "./button.ts";
import { useId } from "./id.ts";
import { useMessages } from "./provider.ts";
import { icons } from "@mitena-ui/core";

/**
 * Modal dialog on the native `<dialog>` element, using the same open, close and
 * dismiss behavior as every Mitena adapter (`@mitena-ui/dom`). Focus moves inside
 * on open and returns to the trigger on close. Rendered in place, so it inherits
 * the theme scope and direction of where it is used.
 *
 * Slots: `trigger` (receives `{ open }`), default (body), `footer` (receives `{ close }`).
 * Supports `v-model:open`.
 */
export const Dialog = defineComponent({
  name: "MiDialog",
  props: {
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: false },
    title: { type: String, required: true },
    description: { type: String, default: undefined },
    size: { type: String as PropType<(typeof dialogContract.variants.size)[number]>, default: undefined },
    placement: { type: String as PropType<(typeof dialogContract.variants.placement)[number]>, default: undefined },
    closeOnEscape: { type: Boolean, default: true },
    closeOnOutsideClick: { type: Boolean, default: true },
    hideCloseButton: { type: Boolean, default: false },
    role: { type: String as PropType<"dialog" | "alertdialog">, default: "dialog" },
  },
  emits: { "update:open": (_open: boolean) => true, openChange: (_open: boolean, _reason?: DismissReason) => true },
  setup(props, { slots, emit, expose }) {
    const messages = useMessages();
    const el = ref<HTMLDialogElement | null>(null);
    const inner = ref(props.defaultOpen);
    const isOpen = computed(() => props.open ?? inner.value);
    const titleId = useId("mi-dialog");
    const descriptionId = `${titleId}-desc`;

    const setOpen = (next: boolean, reason?: DismissReason) => {
      inner.value = next;
      emit("update:open", next);
      emit("openChange", next, reason);
    };
    const sync = () => {
      const dialog = el.value;
      if (!dialog) return;
      if (isOpen.value && !dialog.open) openDialog(dialog);
      if (!isOpen.value && dialog.open) closeDialog(dialog);
    };
    let unbind: (() => void) | undefined;
    const onNativeClose = () => {
      if (isOpen.value) setOpen(false, "programmatic");
    };
    onMounted(() => {
      const dialog = el.value!;
      unbind = bindDialogDismiss(dialog, { closeOnEscape: props.closeOnEscape, closeOnOutsideClick: props.closeOnOutsideClick, onDismiss: (reason) => setOpen(false, reason) });
      dialog.addEventListener("close", onNativeClose);
      sync();
    });
    watch(isOpen, sync, { flush: "post" });
    onBeforeUnmount(() => {
      unbind?.();
      el.value?.removeEventListener("close", onNativeClose);
      if (el.value?.open) el.value.close();
    });
    expose({ show: () => setOpen(true), close: () => setOpen(false, "programmatic") });

    return () => {
      const v = resolveVariants(dialogContract, { size: props.size, placement: props.placement });
      return [
        slots.trigger?.({ open: () => setOpen(true), expanded: isOpen.value }),
        h(
          "dialog",
          {
            ref: el,
            class: "mi-dialog",
            role: props.role === "alertdialog" ? "alertdialog" : undefined,
            "aria-modal": "true",
            "aria-labelledby": titleId,
            "aria-describedby": props.description ? descriptionId : undefined,
            "data-size": v.size,
            "data-placement": v.placement,
          },
          [
            h("div", { "data-part": "header" }, [
              h("div", null, [h("h2", { id: titleId, "data-part": "title" }, props.title), props.description && h("p", { id: descriptionId, "data-part": "description" }, props.description)]),
              !props.hideCloseButton &&
                h(IconButton, { label: messages.value.close, size: "sm", "data-part": "close", onClick: () => setOpen(false, "close-button") }, () =>
                  h("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", innerHTML: icons.x }),
                ),
            ]),
            slots.default && h("div", { "data-part": "body" }, slots.default()),
            slots.footer && h("div", { "data-part": "footer" }, slots.footer({ close: () => setOpen(false, "programmatic") })),
          ],
        ),
      ];
    };
  },
});

/** A dialog that slides in from the inline start or end edge (RTL-aware). */
export const Drawer = defineComponent({
  name: "MiDrawer",
  props: { side: { type: String as PropType<"start" | "end">, default: "end" } },
  setup(props, { slots, attrs }) {
    return () => h(Dialog, { ...attrs, placement: props.side } as never, slots);
  },
});
