import { defineComponent, h, type PropType } from "vue";
import { badgeContract, calloutContract, cardContract, resolveVariants } from "@motifspan/core";

export const Badge = defineComponent({
  name: "MsBadge",
  props: {
    tone: { type: String as PropType<(typeof badgeContract.variants.tone)[number]>, default: undefined },
    dot: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    return () => h("span", { class: "ms-badge", "data-tone": resolveVariants(badgeContract, { tone: props.tone }).tone }, [props.dot && h("span", { "data-part": "dot", "aria-hidden": "true" }), slots.default?.()]);
  },
});

/** Surface for grouped content. Slots: header (or the `title` prop), default (body) and footer. */
export const Card = defineComponent({
  name: "MsCard",
  props: {
    variant: { type: String as PropType<(typeof cardContract.variants.variant)[number]>, default: undefined },
    padding: { type: String as PropType<(typeof cardContract.variants.padding)[number]>, default: undefined },
    title: { type: String, default: undefined },
    headingLevel: { type: Number as PropType<2 | 3 | 4>, default: 3 },
  },
  setup(props, { slots }) {
    return () => {
      const v = resolveVariants(cardContract, { variant: props.variant, padding: props.padding });
      const header = props.title || slots.header || slots.actions;
      return h("div", { class: "ms-card", "data-variant": v.variant, "data-padding": v.padding }, [
        header && h("div", { "data-part": "header" }, [props.title && h(`h${props.headingLevel}`, { "data-part": "title" }, props.title), slots.header?.(), slots.actions?.()]),
        slots.default && h("div", { "data-part": "body" }, slots.default()),
        slots.footer && h("div", { "data-part": "footer" }, slots.footer()),
      ]);
    };
  },
});

/** Inline message for information, success, warnings and errors. */
export const Callout = defineComponent({
  name: "MsCallout",
  props: {
    tone: { type: String as PropType<(typeof calloutContract.variants.tone)[number]>, default: undefined },
    title: { type: String, default: undefined },
    /** Announce when it appears: `alert` for danger, `status` otherwise. */
    live: { type: Boolean, default: false },
  },
  setup(props, { slots }) {
    return () => {
      const tone = resolveVariants(calloutContract, { tone: props.tone }).tone;
      return h("div", { class: "ms-callout", "data-tone": tone, role: props.live ? (tone === "danger" ? "alert" : "status") : undefined }, [
        slots.icon && h("span", { "data-part": "icon", "aria-hidden": "true" }, slots.icon()),
        h("div", { "data-part": "body" }, [props.title && h("p", { "data-part": "title" }, props.title), slots.default?.()]),
      ]);
    };
  },
});
