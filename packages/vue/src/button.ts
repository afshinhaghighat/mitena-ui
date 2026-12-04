import { defineComponent, h, type PropType } from "vue";
import { buttonContract, iconButtonContract, resolveVariants } from "@motifspan/core";
import { useMessages } from "./provider.ts";

export type ButtonIntent = (typeof buttonContract.variants.intent)[number];
export type ButtonSize = (typeof buttonContract.variants.size)[number];

/** Triggers an action. `intent` sets emphasis; `danger` is for destructive actions. */
export const Button = defineComponent({
  name: "MsButton",
  props: {
    intent: { type: String as PropType<ButtonIntent>, default: undefined },
    size: { type: String as PropType<ButtonSize>, default: undefined },
    type: { type: String as PropType<"button" | "submit" | "reset">, default: "button" },
    /** Shows a spinner, sets aria-busy and ignores clicks while keeping focus. */
    loading: { type: Boolean, default: false },
    loadingLabel: { type: String, default: undefined },
    fullWidth: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
  },
  emits: { click: (_event: MouseEvent) => true },
  setup(props, { slots, emit }) {
    const messages = useMessages();
    return () => {
      const v = resolveVariants(buttonContract, { intent: props.intent, size: props.size });
      return h(
        "button",
        {
          type: props.type,
          class: "ms-button",
          "data-intent": v.intent,
          "data-size": v.size,
          "data-loading": props.loading ? "" : undefined,
          "data-full-width": props.fullWidth ? "" : undefined,
          "aria-busy": props.loading ? "true" : undefined,
          "aria-disabled": props.loading ? "true" : undefined,
          disabled: props.disabled || undefined,
          onClick: (event: MouseEvent) => (props.loading ? event.preventDefault() : emit("click", event)),
        },
        [
          props.loading ? h("span", { class: "ms-spinner", "data-part": "spinner", "aria-hidden": "true" }) : slots.iconStart && h("span", { "data-part": "icon", "aria-hidden": "true" }, slots.iconStart()),
          h("span", { "data-part": "label" }, slots.default?.()),
          props.loading && h("span", { class: "ms-visually-hidden" }, props.loadingLabel ?? messages.value.loading),
          !props.loading && slots.iconEnd && h("span", { "data-part": "icon", "aria-hidden": "true" }, slots.iconEnd()),
        ],
      );
    };
  },
});

/** Icon-only button. `label` is required because there is no visible text. */
export const IconButton = defineComponent({
  name: "MsIconButton",
  props: {
    label: { type: String, required: true },
    intent: { type: String as PropType<(typeof iconButtonContract.variants.intent)[number]>, default: undefined },
    size: { type: String as PropType<(typeof iconButtonContract.variants.size)[number]>, default: undefined },
    type: { type: String as PropType<"button" | "submit" | "reset">, default: "button" },
  },
  setup(props, { slots }) {
    return () => {
      const v = resolveVariants(iconButtonContract, { intent: props.intent, size: props.size });
      return h("button", { type: props.type, class: "ms-icon-button", "aria-label": props.label, title: props.label, "data-intent": v.intent, "data-size": v.size }, [
        h("span", { "data-part": "icon", "aria-hidden": "true", style: { display: "contents" } }, slots.default?.()),
      ]);
    };
  },
});
