import { describe, expect, it } from "vitest";
import { h, nextTick, ref } from "vue";
import { mount } from "@vue/test-utils";
import { renderToString } from "vue/server-renderer";
import { createSSRApp } from "vue";
import { buttonContract, badgeContract } from "@motifspan/core";
import { Badge, Breadcrumb, Button, Callout, Card, Checkbox, Dialog, Field, Input, MotifspanProvider, Select, Switch, Tabs, ThemeScope } from "../src/index.ts";

describe("shared markup contract", () => {
  it("renders every button variant as data attributes", () => {
    for (const intent of buttonContract.variants.intent) {
      for (const size of buttonContract.variants.size) {
        const el = mount(Button, { props: { intent, size }, slots: { default: () => "Go" } }).find("button");
        expect(el.classes()).toContain("ms-button");
        expect(el.attributes("data-intent")).toBe(intent);
        expect(el.attributes("data-size")).toBe(size);
      }
    }
  });

  it("falls back to contract defaults", () => {
    const el = mount(Button, { slots: { default: () => "Go" } }).find("button");
    expect(el.attributes("data-intent")).toBe(buttonContract.defaults.intent);
    expect(el.attributes("type")).toBe("button");
    for (const tone of badgeContract.variants.tone) expect(mount(Badge, { props: { tone } }).attributes("data-tone")).toBe(tone);
  });

  it("marks loading buttons busy and swallows clicks", async () => {
    const wrapper = mount(Button, { props: { loading: true }, slots: { default: () => "Save" } });
    await wrapper.find("button").trigger("click");
    expect(wrapper.emitted("click")).toBeUndefined();
    expect(wrapper.find("button").attributes("aria-busy")).toBe("true");
    expect(wrapper.text()).toContain("Loading");
  });

  it("renders card and callout parts", () => {
    const card = mount(Card, { props: { title: "Plan" }, slots: { default: () => "Body", footer: () => "Foot" } });
    expect(card.find('[data-part="title"]').text()).toBe("Plan");
    expect(card.find('[data-part="footer"]').text()).toBe("Foot");
    const callout = mount(Callout, { props: { tone: "danger", title: "Failed", live: true }, slots: { default: () => "Two tokens are missing." } });
    expect(callout.attributes("role")).toBe("alert");
  });
});

describe("forms", () => {
  it("wires label, hint and error to the control", () => {
    const wrapper = mount(Field, { props: { label: "Website", hint: "Your homepage", error: "Enter a full URL", required: true, id: "site" }, slots: { default: () => h(Input) } });
    const input = wrapper.find("input");
    expect(wrapper.find("label").attributes("for")).toBe("site");
    expect(input.attributes("id")).toBe("site");
    expect(input.attributes("aria-invalid")).toBe("true");
    expect(input.attributes("aria-describedby")).toBe("site-error site-hint");
    expect(input.attributes("required")).toBeDefined();
  });

  it("supports v-model on inputs, selects, checkboxes and switches", async () => {
    const text = mount(Input, { props: { modelValue: "a" } });
    await text.find("input").setValue("Leila");
    expect(text.emitted("update:modelValue")?.at(-1)).toEqual(["Leila"]);

    const select = mount(Select, { props: { modelValue: "de", options: [{ value: "de", label: "Germany" }, { value: "pt", label: "Portugal" }], placeholder: "Choose" } });
    expect(select.findAll("option")).toHaveLength(3);
    await select.find("select").setValue("pt");
    expect(select.emitted("update:modelValue")?.at(-1)).toEqual(["pt"]);

    const box = mount(Checkbox, { props: { label: "Email me", modelValue: false } });
    await box.find("input").setValue(true);
    expect(box.emitted("update:modelValue")?.at(-1)).toEqual([true]);
    expect(mount(Checkbox, { props: { label: "All", indeterminate: true } }).find("input").attributes("aria-checked")).toBe("mixed");

    const sw = mount(Switch, { props: { label: "Digest" } });
    expect(sw.find("input").attributes("role")).toBe("switch");
  });
});

describe("navigation", () => {
  const items = [
    { value: "profile", label: "Profile" },
    { value: "team", label: "Team", disabled: true },
    { value: "billing", label: "Billing" },
  ];

  it("links tabs to panels and follows the shared keyboard model", async () => {
    const wrapper = mount(Tabs, { props: { items, label: "Settings" }, slots: { profile: () => "P", team: () => "T", billing: () => "B" }, attachTo: document.body });
    const tabs = wrapper.findAll('[role="tab"]');
    expect(tabs[0]!.attributes("aria-selected")).toBe("true");
    expect(document.getElementById(tabs[0]!.attributes("aria-controls")!)?.textContent).toBe("P");
    await tabs[0]!.trigger("keydown", { key: "ArrowRight" });
    expect(wrapper.findAll('[role="tab"]')[2]!.attributes("aria-selected")).toBe("true");
    expect(wrapper.emitted("update:modelValue")?.at(-1)).toEqual(["billing"]);
    await wrapper.findAll('[role="tab"]')[2]!.trigger("keydown", { key: "Home" });
    expect(wrapper.findAll('[role="tab"]')[0]!.attributes("aria-selected")).toBe("true");
    wrapper.unmount();
  });

  it("marks the last breadcrumb as the current page, localized", () => {
    const wrapper = mount(MotifspanProvider, { props: { locale: "de" }, slots: { default: () => h(Breadcrumb, { items: [{ label: "Start", href: "/" }, { label: "Bestellungen" }] }) } });
    expect(wrapper.find("nav").attributes("aria-label")).not.toBe("Breadcrumb");
    expect(wrapper.find('[aria-current="page"]').text()).toBe("Bestellungen");
  });
});

describe("dialog", () => {
  it("opens from its trigger, closes on the close button and reports why", async () => {
    const wrapper = mount(Dialog, {
      props: { title: "Invite a teammate", description: "They get an email." },
      slots: { trigger: ({ open }: { open: () => void }) => h("button", { class: "open", onClick: open }, "Invite"), default: () => "Body" },
      attachTo: document.body,
    });
    const dialog = wrapper.find("dialog");
    expect(dialog.attributes("aria-labelledby")).toBe(wrapper.find('[data-part="title"]').attributes("id"));
    await wrapper.find("button.open").trigger("click");
    await nextTick();
    expect((dialog.element as HTMLDialogElement).open).toBe(true);
    await wrapper.find('[data-part="close"]').trigger("click");
    await nextTick();
    expect((dialog.element as HTMLDialogElement).open).toBe(false);
    expect(wrapper.emitted("openChange")?.at(-1)).toEqual([false, "close-button"]);
    wrapper.unmount();
  });

  it("follows a controlled open prop", async () => {
    const open = ref(true);
    const wrapper = mount({ setup: () => () => h(Dialog, { title: "Hi", open: open.value, "onUpdate:open": (v: boolean) => (open.value = v) }) }, { attachTo: document.body });
    await nextTick();
    expect((wrapper.find("dialog").element as HTMLDialogElement).open).toBe(true);
    open.value = false;
    await nextTick();
    await nextTick();
    expect((wrapper.find("dialog").element as HTMLDialogElement).open).toBe(false);
    wrapper.unmount();
  });
});

describe("server rendering", () => {
  it("renders without a DOM and keeps theme scopes", async () => {
    const app = createSSRApp({
      render: () => h(ThemeScope, { theme: "dark", brand: "pomegranate", locale: "fa" }, () => [h(Field, { label: "نام" }, () => h(Input)), h(Button, null, () => "ذخیره")]),
    });
    const html = await renderToString(app);
    expect(html).toContain('data-ms-theme="dark"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('class="ms-input"');
  });
});
