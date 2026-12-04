import { computed, defineComponent, h, inject, provide, type ComputedRef, type InjectionKey, type PropType } from "vue";
import { directionOf, getMessages, type Messages } from "@motifspan/core";

const MessagesKey: InjectionKey<ComputedRef<Messages>> = Symbol("motifspan-messages");

/** Localized strings for built-in labels (close, loading, breadcrumb …). */
export function useMessages(): ComputedRef<Messages> {
  return inject(MessagesKey, computed(() => getMessages("en")));
}

/** Sets the locale (and optional string overrides) for every Motifspan component inside it. */
export const MotifspanProvider = defineComponent({
  name: "MotifspanProvider",
  props: {
    locale: { type: String, default: "en" },
    messages: { type: Object as PropType<Partial<Messages>>, default: undefined },
  },
  setup(props, { slots }) {
    provide(MessagesKey, computed(() => getMessages(props.locale, props.messages)));
    return () => slots.default?.();
  },
});

/** A theme, brand, direction or locale scope. Overlays opened inside inherit it. */
export const ThemeScope = defineComponent({
  name: "ThemeScope",
  props: {
    theme: { type: String as PropType<"light" | "dark" | "auto">, default: undefined },
    brand: { type: String, default: undefined },
    dir: { type: String as PropType<"ltr" | "rtl">, default: undefined },
    locale: { type: String, default: undefined },
    /** Adds `ms-root` so the scope paints its own surface and text color. */
    root: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    const parent = useMessages();
    provide(MessagesKey, computed(() => (props.locale ? getMessages(props.locale) : parent.value)));
    return () =>
      h(
        "div",
        {
          class: props.root ? "ms-root" : undefined,
          "data-ms-theme": props.theme,
          "data-ms-brand": props.brand,
          dir: props.dir ?? (props.locale ? directionOf(props.locale) : undefined),
          lang: props.locale,
        },
        slots.default?.(),
      );
  },
});
