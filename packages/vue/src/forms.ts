import { computed, defineComponent, h, inject, provide, ref, watchEffect, type ComputedRef, type InjectionKey, type PropType } from "vue";
import { useId } from "./id.ts";
import { useMessages } from "./provider.ts";

interface FieldContext {
  id: string;
  describedBy: string | undefined;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

const FieldKey: InjectionKey<ComputedRef<FieldContext>> = Symbol("motifspan-field");

/** Attributes a control receives from the Field around it. Exported for custom controls. */
export function useFieldControl(own: { id?: string | undefined; describedBy?: string | undefined } = {}) {
  const field = inject(FieldKey, null);
  return computed(() => {
    const f = field?.value;
    if (!f) return { id: own.id, "aria-describedby": own.describedBy };
    return {
      id: own.id ?? f.id,
      "aria-describedby": [f.describedBy, own.describedBy].filter(Boolean).join(" ") || undefined,
      "aria-invalid": f.invalid ? "true" : undefined,
      required: f.required || undefined,
      disabled: f.disabled || undefined,
    };
  });
}

/** Label, hint and error wired to the control inside it with ids and aria attributes. */
export const Field = defineComponent({
  name: "MsField",
  props: {
    label: { type: String, required: true },
    hint: { type: String, default: undefined },
    /** Error message. Sets aria-invalid on the control and links the message. */
    error: { type: String, default: undefined },
    required: { type: Boolean, default: false },
    optional: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    id: { type: String, default: undefined },
  },
  setup(props, { slots }) {
    const messages = useMessages();
    const auto = useId();
    const controlId = computed(() => props.id ?? `${auto}-control`);
    const hintId = computed(() => (props.hint ? `${controlId.value}-hint` : undefined));
    const errorId = computed(() => (props.error ? `${controlId.value}-error` : undefined));
    provide(
      FieldKey,
      computed(() => ({
        id: controlId.value,
        describedBy: [errorId.value, hintId.value].filter(Boolean).join(" ") || undefined,
        invalid: Boolean(props.error),
        required: props.required,
        disabled: props.disabled,
      })),
    );
    return () =>
      h("div", { class: "ms-field", "data-invalid": props.error ? "" : undefined }, [
        h("label", { for: controlId.value, "data-part": "label" }, [
          props.label,
          props.required && h("span", { "data-part": "required", "aria-hidden": "true" }, "*"),
          props.optional && h("span", { "data-part": "optional" }, `(${messages.value.optional})`),
        ]),
        props.hint && h("p", { id: hintId.value, "data-part": "hint" }, props.hint),
        slots.default?.(),
        props.error && h("p", { id: errorId.value, "data-part": "error" }, props.error),
      ]);
  },
});

const textProps = {
  modelValue: { type: [String, Number] as PropType<string | number>, default: undefined },
  id: { type: String, default: undefined },
};

/** Text input. Supports `v-model` and picks up label, hint and error from a surrounding Field. */
export const Input = defineComponent({
  name: "MsInput",
  inheritAttrs: false,
  props: textProps,
  emits: { "update:modelValue": (_value: string) => true },
  setup(props, { attrs, emit }) {
    const control = useFieldControl({ id: props.id });
    return () => h("input", { ...attrs, ...control.value, class: ["ms-input", attrs.class], value: props.modelValue, onInput: (e: Event) => emit("update:modelValue", (e.target as HTMLInputElement).value) });
  },
});

export const Textarea = defineComponent({
  name: "MsTextarea",
  inheritAttrs: false,
  props: textProps,
  emits: { "update:modelValue": (_value: string) => true },
  setup(props, { attrs, emit }) {
    const control = useFieldControl({ id: props.id });
    return () => h("textarea", { ...attrs, ...control.value, class: ["ms-textarea", attrs.class], value: props.modelValue, onInput: (e: Event) => emit("update:modelValue", (e.target as HTMLTextAreaElement).value) });
  },
});

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/** Native select with an optional placeholder option. */
export const Select = defineComponent({
  name: "MsSelect",
  inheritAttrs: false,
  props: {
    ...textProps,
    options: { type: Array as PropType<SelectOption[]>, default: () => [] },
    placeholder: { type: String, default: undefined },
  },
  emits: { "update:modelValue": (_value: string) => true },
  setup(props, { attrs, emit, slots }) {
    const control = useFieldControl({ id: props.id });
    return () =>
      h(
        "select",
        { ...attrs, ...control.value, class: ["ms-select", attrs.class], value: props.modelValue, onChange: (e: Event) => emit("update:modelValue", (e.target as HTMLSelectElement).value) },
        [
          props.placeholder && h("option", { value: "" }, props.placeholder),
          ...props.options.map((o) => h("option", { key: o.value, value: o.value, disabled: o.disabled, selected: o.value === props.modelValue }, o.label)),
          slots.default?.(),
        ],
      );
  },
});

const choiceProps = {
  modelValue: { type: Boolean, default: undefined },
  label: { type: String, required: true as const },
  description: { type: String, default: undefined },
};

/** Checkbox with its label. `indeterminate` shows the mixed state. */
export const Checkbox = defineComponent({
  name: "MsCheckbox",
  inheritAttrs: false,
  props: { ...choiceProps, indeterminate: { type: Boolean, default: false } },
  emits: { "update:modelValue": (_value: boolean) => true },
  setup(props, { attrs, emit }) {
    const input = ref<HTMLInputElement | null>(null);
    watchEffect(() => {
      if (input.value) input.value.indeterminate = props.indeterminate;
    });
    return () =>
      h("label", { class: ["ms-choice", attrs.class] }, [
        h("input", { ...attrs, class: "ms-checkbox", ref: input, type: "checkbox", checked: props.modelValue, "aria-checked": props.indeterminate ? "mixed" : undefined, onChange: (e: Event) => emit("update:modelValue", (e.target as HTMLInputElement).checked) }),
        h("span", null, [props.label, props.description && h("span", { "data-part": "description" }, props.description)]),
      ]);
  },
});

/** On/off switch for settings that apply immediately. */
export const Switch = defineComponent({
  name: "MsSwitch",
  inheritAttrs: false,
  props: choiceProps,
  emits: { "update:modelValue": (_value: boolean) => true },
  setup(props, { attrs, emit }) {
    return () =>
      h("label", { class: ["ms-choice", attrs.class], style: { alignItems: "center" } }, [
        h("input", { ...attrs, class: "ms-switch", type: "checkbox", role: "switch", checked: props.modelValue, onChange: (e: Event) => emit("update:modelValue", (e.target as HTMLInputElement).checked) }),
        h("span", null, [props.label, props.description && h("span", { "data-part": "description" }, props.description)]),
      ]);
  },
});
