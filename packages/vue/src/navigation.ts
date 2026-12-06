import { computed, defineComponent, h, ref, type PropType } from "vue";
import { rovingIndex, type Direction } from "@mitena-ui/core";
import { useId } from "./id.ts";
import { useMessages } from "./provider.ts";

export interface TabItem {
  value: string;
  label: string;
  disabled?: boolean;
}

function dirOf(el: Element | null): Direction {
  return el && getComputedStyle(el).direction === "rtl" ? "rtl" : "ltr";
}

/**
 * Tabs with the shared keyboard model: arrow keys (mirrored in RTL), Home and End,
 * disabled tabs skipped. Panel content goes in a slot named after each item's value.
 * Supports `v-model` for the selected value.
 */
export const Tabs = defineComponent({
  name: "MiTabs",
  props: {
    items: { type: Array as PropType<TabItem[]>, required: true },
    /** Accessible name for the tab list. */
    label: { type: String, required: true },
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    orientation: { type: String as PropType<"horizontal" | "vertical">, default: "horizontal" },
  },
  emits: { "update:modelValue": (_value: string) => true },
  setup(props, { slots, emit }) {
    const base = useId("mi-tabs");
    const inner = ref(props.defaultValue ?? props.items.find((i) => !i.disabled)?.value);
    const selected = computed(() => props.modelValue ?? inner.value);
    const list = ref<HTMLElement | null>(null);
    const select = (value: string) => {
      inner.value = value;
      emit("update:modelValue", value);
    };
    const onKeydown = (event: KeyboardEvent) => {
      const current = props.items.findIndex((i) => i.value === selected.value);
      const next = rovingIndex({ key: event.key, current, count: props.items.length, orientation: props.orientation, dir: dirOf(list.value), isDisabled: (i) => Boolean(props.items[i]!.disabled) });
      if (next === null) return;
      event.preventDefault();
      select(props.items[next]!.value);
      list.value?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
    };
    return () =>
      h("div", { class: "mi-tabs" }, [
        h(
          "div",
          { role: "tablist", "aria-label": props.label, "aria-orientation": props.orientation === "vertical" ? "vertical" : undefined, ref: list, onKeydown },
          props.items.map((item) =>
            h(
              "button",
              {
                key: item.value,
                type: "button",
                role: "tab",
                id: `${base}-tab-${item.value}`,
                "aria-controls": `${base}-panel-${item.value}`,
                "aria-selected": String(item.value === selected.value),
                tabindex: item.value === selected.value ? 0 : -1,
                disabled: item.disabled || undefined,
                onClick: () => select(item.value),
              },
              item.label,
            ),
          ),
        ),
        ...props.items.map((item) =>
          h("div", { key: item.value, role: "tabpanel", id: `${base}-panel-${item.value}`, "aria-labelledby": `${base}-tab-${item.value}`, hidden: item.value !== selected.value, tabindex: 0 }, slots[item.value]?.()),
        ),
      ]);
  },
});

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

/** Where the current page sits. The last item is marked as the current page. */
export const Breadcrumb = defineComponent({
  name: "MiBreadcrumb",
  props: { items: { type: Array as PropType<BreadcrumbItem[]>, required: true } },
  setup(props) {
    const messages = useMessages();
    return () =>
      h("nav", { class: "mi-breadcrumb", "aria-label": messages.value.breadcrumb }, [
        h(
          "ol",
          null,
          props.items.map((item, i) => {
            const last = i === props.items.length - 1;
            return h("li", { key: i }, last || !item.href ? h("span", { "aria-current": last ? "page" : undefined }, item.label) : h("a", { href: item.href }, item.label));
          }),
        ),
      ]);
  },
});
