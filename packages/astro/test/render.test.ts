import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { beforeAll, describe, expect, it } from "vitest";
import { buttonContract, contracts } from "@mitena-ui/core";
import Button from "../src/Button.astro";
import Badge from "../src/Badge.astro";
import Card from "../src/Card.astro";
import Dialog from "../src/Dialog.astro";
import Tabs from "../src/Tabs.astro";
import Menu from "../src/Menu.astro";
import Accordion from "../src/Accordion.astro";
import Input from "../src/Input.astro";
import Select from "../src/Select.astro";
import RadioGroup from "../src/RadioGroup.astro";
import Breadcrumb from "../src/Breadcrumb.astro";
import ThemeScope from "../src/ThemeScope.astro";
import Header from "../src/Header.astro";

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const render = (c: any, props: Record<string, unknown> = {}, slots: Record<string, string> = {}) =>
  container.renderToString(c, { props, slots });

describe("static components", () => {
  it("renders a button with contract defaults and no script", async () => {
    const html = await render(Button, {}, { default: "Save" });
    expect(html).toContain('class="mi-button"');
    expect(html).toContain(`data-intent="${buttonContract.defaults.intent}"`);
    expect(html).toContain('type="button"');
    expect(html).not.toContain("<script");
  });

  it("renders a link when href is set and accepts every contract intent", async () => {
    for (const intent of contracts.button.variants.intent) {
      const html = await render(Button, { href: "/go", intent }, { default: "Go" });
      expect(html).toMatch(/^<a /);
      expect(html).toContain(`data-intent="${intent}"`);
      expect(html).not.toContain("type=");
    }
  });

  it("falls back to defaults for unknown variant values", async () => {
    const html = await render(Badge, { tone: "nope" }, { default: "New" });
    expect(html).toContain('data-tone="neutral"');
  });

  it("renders card slots", async () => {
    const html = await render(Card, { title: "Order", href: "/o/1" }, { default: "Body", footer: "Foot" });
    expect(html).toContain("mi-card");
    expect(html).toContain('href="/o/1"');
    expect(html).toContain("Foot");
  });

  it("renders a native accordion without JavaScript", async () => {
    const html = await render(Accordion, { items: [{ value: "a", title: "Shipping", open: true }, { value: "b", title: "Returns" }], exclusive: true }, { a: "Ships fast", b: "30 days" });
    expect(html.match(/<details/g)).toHaveLength(2);
    expect(html).toContain('name="mi-accordion"');
    expect(html).toContain("Ships fast");
    expect(html).not.toContain("<script");
  });

  it("marks the last breadcrumb as current", async () => {
    const html = await render(Breadcrumb, { items: [{ label: "Home", href: "/" }, { label: "Orders" }] });
    expect(html).toContain('aria-label="Breadcrumb"');
    expect(html).toContain('<span aria-current="page">Orders</span>');
  });

  it("derives direction from locale in ThemeScope", async () => {
    const html = await render(ThemeScope, { theme: "dark", brand: "pomegranate", locale: "fa", root: true }, { default: "x" });
    expect(html).toContain('data-mi-theme="dark"');
    expect(html).toContain('data-mi-brand="pomegranate"');
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("mi-root");
  });
});

describe("forms", () => {
  it("wires label, hint and error to the input", async () => {
    const html = await render(Input, { label: "Email", hint: "Work address", error: "Required", required: true, type: "email" });
    expect(html).toContain('for="mi-email"');
    expect(html).toContain('id="mi-email"');
    expect(html).toContain('aria-describedby="mi-email-hint mi-email-error"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('data-part="required"');
  });

  it("renders a bare input without a field wrapper", async () => {
    const html = await render(Input, { name: "q" });
    expect(html).not.toContain("mi-field");
    expect(html).toContain('class="mi-input"');
  });

  it("renders select options with a placeholder and selection", async () => {
    const html = await render(Select, { label: "Country", placeholder: "Choose…", value: "de", options: [{ value: "de", label: "Germany" }, { value: "ir", label: "Iran" }] });
    expect(html).toMatch(/<option value="de" selected/);
    expect(html).toContain("Choose…");
  });

  it("renders a radio group with native radios", async () => {
    const html = await render(RadioGroup, { legend: "Plan", name: "plan", value: "pro", options: [{ value: "free", label: "Free" }, { value: "pro", label: "Pro" }] });
    expect(html.match(/type="radio"/g)).toHaveLength(2);
    expect(html).toMatch(/value="pro" checked/);
  });
});

describe("interactive components", () => {
  it("renders a labelled dialog with a close control and footer", async () => {
    const html = await render(Dialog, { id: "invite", title: "Invite", description: "Send a link", size: "sm" }, { default: "Body", footer: "Actions" });
    expect(html).toContain('<dialog id="invite"');
    expect(html).toContain('x-data="miDialog(');
    expect(html).toContain('aria-labelledby="invite-title"');
    expect(html).toContain('aria-describedby="invite-description"');
    expect(html).toContain("data-mi-close");
    expect(html).toContain('data-part="footer"');
  });

  it("alert dialogs do not close on outside click by default", async () => {
    const html = await render(Dialog, { id: "del", title: "Delete?", role: "alertdialog" });
    expect(html).toContain('role="alertdialog"');
    expect(html).toMatch(/x-data="miDialog\(\{&quot;closeOnEscape&quot;:true,&quot;closeOnOutsideClick&quot;:false\}\)"/);
  });

  it("renders tabs with one selected tab and hidden panels", async () => {
    const html = await render(Tabs, { label: "Account", items: [{ value: "profile", label: "Profile" }, { value: "billing", label: "Billing" }] }, { profile: "P", billing: "B" });
    expect(html).toContain('role="tablist"');
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(html).toContain('aria-controls="mi-tabs-account-panel-billing"');
    expect(html).toMatch(/id="mi-tabs-account-panel-billing"[^>]*hidden/);
  });

  it("hands tabs to Alpine with the selected value and per-item bindings", async () => {
    const html = await render(Tabs, { label: "Account", value: "billing", items: [{ value: "profile", label: "Profile" }, { value: "billing", label: "Billing" }] }, { profile: "P", billing: "B" });
    expect(html).toContain('x-data="miTabs({&quot;value&quot;:&quot;billing&quot;,&quot;orientation&quot;:&quot;horizontal&quot;})"');
    expect(html).toContain('x-bind="tablist(&quot;Account&quot;)"');
    expect(html).toContain('x-bind="tab(&quot;profile&quot;)"');
    expect(html).toContain('x-bind="panel(&quot;billing&quot;)"');
    expect(html).toContain("<script");
  });

  it("renders a menu button with hidden items", async () => {
    const html = await render(Menu, { label: "Actions", items: [{ label: "Edit" }, { separator: true }, { label: "Delete", tone: "danger" }] });
    expect(html).toContain('aria-haspopup="menu"');
    expect(html).toContain('aria-expanded="false"');
    expect(html.match(/role="menuitem"/g)).toHaveLength(2);
    expect(html).toContain('role="separator"');
    expect(html).toContain('x-data="miMenu()"');
    expect(html).toContain('x-bind="item(&quot;Delete&quot;)"');
  });

  it("gives the header a drawer for narrow screens", async () => {
    const html = await render(Header, { brand: "Motif", links: [{ label: "Shop", href: "/shop", current: true }] });
    expect(html).toContain('data-mi-open="mi-site-header-drawer"');
    expect(html).toContain('id="mi-site-header-drawer"');
    expect(html).toContain('aria-current="page"');
  });
});

describe("content components", async () => {
  const [{ default: AvatarGroup }, { default: Rating }, { default: Marquee }, { default: Carousel }, { default: Collapse }, { default: DatePicker }, { default: Legend }] = await Promise.all([
    import("../src/AvatarGroup.astro"),
    import("../src/Rating.astro"),
    import("../src/Marquee.astro"),
    import("../src/Carousel.astro"),
    import("../src/Collapse.astro"),
    import("../src/DatePicker.astro"),
    import("../src/Legend.astro"),
  ]);

  it("caps an avatar group with a +N chip", async () => {
    const html = await render(AvatarGroup, { label: "Team", max: 2, people: [{ name: "Sara Karimi" }, { name: "Leo Park" }, { name: "Ana Diaz" }] });
    expect(html).toContain('aria-label="1 more"');
    expect(html).not.toContain("<script");
  });

  it("renders ratings as radios or a read-only image", async () => {
    const radios = await render(Rating, { label: "Rate it", name: "r", value: 4 });
    expect(radios.match(/type="radio"/g)).toHaveLength(5);
    expect(radios).toMatch(/id="r-4"[^>]*checked|checked[^>]*id="r-4"/);
    const ro = await render(Rating, { label: "Average", readOnly: true, value: 4.5 });
    expect(ro).toContain('role="img"');
    expect(ro).toContain("--mi-rating:4.5");
  });

  it("duplicates the marquee track for assistive-tech-free looping", async () => {
    const html = await render(Marquee, { label: "Logos" }, { default: "<span>Acme</span>" });
    expect(html.match(/data-part="track"/g)).toHaveLength(2);
    expect(html).toContain('aria-hidden="true"');
  });

  it("wires carousel and date picker to the dom controllers and collapse to Alpine", async () => {
    expect(await render(Carousel, { label: "Gallery" }, { default: '<div data-part="slide">A</div>' })).toContain("data-mi-carousel");
    const dp = await render(DatePicker, { label: "Check-in", name: "checkin", id: "ci" });
    expect(dp).toContain("data-mi-datepicker");
    expect(dp).toContain('aria-controls="ci-popover"');
    expect(dp).toContain('name="checkin"');
    const collapse = await render(Collapse, { label: "Read more", openLabel: "Read less" }, { default: "Body" });
    expect(collapse).toContain("miDisclosure");
    expect(collapse).toContain("hidden");
  });

  it("maps legend colours to tones or a custom property", async () => {
    const html = await render(Legend, { items: [{ label: "Paid", tone: "success" }, { label: "Other", color: "#7c3aed" }] });
    expect(html).toContain('data-tone="success"');
    expect(html).toContain("--mi-legend-color:#7c3aed");
  });
});

describe("layout and typography components", async () => {
  const [{ default: Splitter }, { default: Divider }, { default: Kbd }, { default: Link }, { default: Figure }] = await Promise.all([
    import("../src/Splitter.astro"),
    import("../src/Divider.astro"),
    import("../src/Kbd.astro"),
    import("../src/Link.astro"),
    import("../src/Figure.astro"),
  ]);

  it("renders a splitter separator wired to the dom controller", async () => {
    const html = await render(Splitter, { size: 30, label: "Resize sidebar" }, { start: "A", end: "B" });
    expect(html).toContain("data-mi-splitter");
    expect(html).toContain('role="separator"');
    expect(html).toContain('aria-valuenow="30"');
    expect(html).toContain("--mi-split:30%");
  });

  it("renders plain, labelled and vertical dividers", async () => {
    expect(await render(Divider)).toContain("<hr");
    expect(await render(Divider, {}, { default: "or" })).toContain('data-label="center"');
    expect(await render(Divider, { orientation: "vertical" })).toContain('aria-orientation="vertical"');
  });

  it("renders key combos, external links and lazy figures", async () => {
    const combo = await render(Kbd, { keys: ["Ctrl", "K"], label: "Control K" });
    expect(combo.match(/class="mi-kbd"/g)).toHaveLength(2);
    const link = await render(Link, { href: "https://example.com", external: true }, { default: "Docs" });
    expect(link).toContain('rel="noopener noreferrer"');
    expect(link).toContain("opens in a new tab");
    const fig = await render(Figure, { src: "/a.jpg", alt: "Harbour", caption: "Kiel" });
    expect(fig).toContain('loading="lazy"');
    expect(fig).toContain("<figcaption>Kiel</figcaption>");
  });
});

describe("wayfinding components", async () => {
  const [{ default: Stepper }, { default: Scrollspy }, { default: MegaMenu }] = await Promise.all([import("../src/Stepper.astro"), import("../src/Scrollspy.astro"), import("../src/MegaMenu.astro")]);

  it("renders stepper states and links back to completed steps", async () => {
    const html = await render(Stepper, { current: 1, steps: [{ label: "Cart", href: "/cart" }, { label: "Shipping" }, { label: "Pay" }] });
    expect(html).toContain('data-state="complete"');
    expect(html).toContain('aria-current="step"');
    expect(html).toContain('href="/cart"');
    expect(html).not.toContain("<script");
  });

  it("wires scrollspy and mega menu to the dom controllers", async () => {
    const spy = await render(Scrollspy, { items: [{ id: "intro", label: "Intro" }] });
    expect(spy).toContain("data-mi-scrollspy");
    expect(spy).toContain('href="#intro"');
    const menu = await render(MegaMenu, { items: [{ label: "Products", groups: [{ links: [{ label: "UI", href: "#ui" }] }] }, { label: "Pricing", href: "#p" }] });
    expect(menu).toContain("data-mi-megamenu");
    expect(menu).toContain('aria-expanded="false"');
    expect(menu).toContain('href="#p"');
  });
});

describe("form controls", async () => {
  const [
    { default: InputGroup },
    { default: FileInput },
    { default: RangeSlider },
    { default: ColorPicker },
    { default: NumberInput },
    { default: StrongPassword },
    { default: CharacterCount },
    { default: PinInput },
    { default: Repeater },
    { default: SearchBox },
    { default: Combobox },
    { default: TimePicker },
  ] = await Promise.all([
    import("../src/InputGroup.astro"),
    import("../src/FileInput.astro"),
    import("../src/RangeSlider.astro"),
    import("../src/ColorPicker.astro"),
    import("../src/NumberInput.astro"),
    import("../src/StrongPassword.astro"),
    import("../src/CharacterCount.astro"),
    import("../src/PinInput.astro"),
    import("../src/Repeater.astro"),
    import("../src/SearchBox.astro"),
    import("../src/Combobox.astro"),
    import("../src/TimePicker.astro"),
  ]);

  it("renders input group addons", async () => {
    const html = await render(InputGroup, { prefix: "https://", variant: "filled" }, { default: '<input class="mi-input">' });
    expect(html).toContain('data-variant="filled"');
    expect(html).toContain('<span data-part="addon">https://</span>');
  });

  it("renders file input, range and color picker markup for their controllers", async () => {
    const file = await render(FileInput, { multiple: true, accept: ".pdf", maxSize: 1000, hint: "PDF only" });
    expect(file).toContain("data-mi-file-input");
    expect(file).toContain('data-max-size="1000"');
    expect(file).toContain('accept=".pdf"');
    const range = await render(RangeSlider, { label: "Volume", value: 25, suffix: "%" });
    expect(range).toContain("--_fill:25%");
    expect(range).toContain('for="mi-volume"');
    expect(range).toMatch(/<output[^>]*>25%<\/output>/);
    const color = await render(ColorPicker, { value: "#0f766e", swatches: [{ value: "#0f766e", label: "Jade" }] });
    expect(color).toContain('type="color"');
    expect(color).toContain('aria-pressed="true"');
  });

  it("renders number input, strong password and character count inside a Field", async () => {
    const num = await render(NumberInput, { label: "Guests", min: 1, max: 8, value: 2 });
    expect(num).toContain("data-mi-number-input");
    expect(num).toContain('for="mi-guests"');
    expect(num).toContain('aria-label="Increase"');
    const pw = await render(StrongPassword, { label: "New password", rules: ["min:12", "number"] });
    expect(pw).toContain("data-mi-strong-password");
    expect(pw).toContain('data-rule="min:12"');
    expect(pw).toContain("At least 12 characters");
    expect(pw).toContain('aria-describedby="mi-new-password-rules"');
    const count = await render(CharacterCount, { label: "Bio", max: 100, value: "Hello" });
    expect(count).toContain('data-max="100"');
    expect(count).toContain("5 / 100");
  });

  it("renders PIN boxes, repeater rows and a search box", async () => {
    const pin = await render(PinInput, { label: "Code", length: 4, separatorAfter: 2, name: "code" });
    expect(pin.match(/aria-label="Character \d of 4"/g)).toHaveLength(4);
    expect(pin).toContain('data-part="separator"');
    expect(pin).toContain('name="code"');
    const rep = await render(Repeater, { count: 2, max: 4 }, { default: '<input id="n-__index__" class="mi-input">' });
    expect(rep).toContain('id="n-0"');
    expect(rep).toContain('id="n-1"');
    expect(rep).toContain('id="n-__index__"');
    expect(rep).toContain('data-max="4"');
    const search = await render(SearchBox, { shortcut: "/", "aria-label": "Search" });
    expect(search).toContain('data-shortcut="/"');
    expect(search).toContain('aria-keyshortcuts="/"');
  });

  it("renders combobox, advanced select and time picker", async () => {
    const options = [{ value: "ada", label: "Ada Lovelace" }, { value: "grace", label: "Grace Hopper" }];
    const single = await render(Combobox, { label: "Assignee", options, value: "grace", name: "who" });
    expect(single).toContain('role="combobox"');
    expect(single).toContain('value="Grace Hopper"');
    expect(single).toContain('data-value="grace" aria-selected="true"');
    const multi = await render(Combobox, { ariaLabel: "Topics", options, value: ["ada", "grace"], multiple: true });
    expect(multi).toContain("data-multiple");
    expect(multi).toContain('aria-multiselectable="true"');
    expect(multi).toContain('data-value="ada,grace"');
    const time = await render(TimePicker, { label: "Starts", min: "09:00", max: "10:00", value: "09:30" });
    expect(time).toContain("data-time");
    expect((time.match(/role="option"/g) ?? []).length).toBe(3);
    expect(time).toMatch(/data-value="09:30"[^>]*aria-selected="true"/);
  });
});

describe("floating components", async () => {
  const [{ default: ContextMenu }, { default: Popover }] = await Promise.all([import("../src/ContextMenu.astro"), import("../src/Popover.astro")]);

  it("renders a hidden context menu inside a focusable target", async () => {
    const html = await render(ContextMenu, { label: "File actions", items: [{ label: "Open", shortcut: "Ctrl O" }, { type: "separator" }, { type: "checkbox", label: "Grid", checked: true }, { label: "Delete", intent: "danger" }] }, { default: "<p>File</p>" });
    expect(html).toContain("data-mi-context-menu");
    expect(html).toContain('tabindex="0"');
    expect(html).toMatch(/role="menu" aria-label="File actions" hidden/);
    expect(html).toContain('aria-keyshortcuts="Ctrl+O"');
    expect(html).toContain('role="menuitemcheckbox" aria-checked="true"');
    expect(html).toContain('data-intent="danger"');
  });

  it("renders a native popover with its trigger", async () => {
    const html = await render(Popover, { id: "share", title: "Share", triggerLabel: "Share", placement: "top-end" }, { default: "<input>" });
    expect(html).toContain('popovertarget="share"');
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('popover="auto"');
    expect(html).toContain('aria-labelledby="share-title"');
    expect(html).toContain('data-placement="top-end"');
    expect(html).toContain('popovertargetaction="hide"');
  });
});
