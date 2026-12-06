import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CharacterCount, ColorPicker, Combobox, Field, FileInput, Input, InputGroup, NumberInput, PinInput, RangeSlider, Repeater, SearchBox, StrongPassword, TimePicker } from "../src/index.ts";

afterEach(cleanup);

// Small DOM matchers, so these tests read like the rest without pulling in jest-dom.
interface DomMatchers<R = unknown> {
  toHaveClass(name: string): R;
  toHaveAttribute(name: string, value?: string): R;
  toHaveValue(value: string | number): R;
  toBeInTheDocument(): R;
  toHaveFocus(): R;
  toBeDisabled(): R;
  toHaveTextContent(text: string): R;
}
declare module "vitest" {
  interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown> extends DomMatchers<R> {}
}
const result = (pass: boolean, message: string) => ({ pass, message: () => message });
expect.extend({
  toHaveClass: (el: Element, name: string) => result(el.classList.contains(name), `expected class ${name} on ${el.outerHTML}`),
  toHaveAttribute: (el: Element, name: string, value?: string) => result(value === undefined ? el.hasAttribute(name) : el.getAttribute(name) === value, `expected ${name}="${value}", got "${el.getAttribute(name)}"`),
  toHaveValue: (el: HTMLInputElement, value: string | number) => result(el.value === String(value), `expected value "${value}", got "${el.value}"`),
  toBeInTheDocument: (el: Element | null) => result(!!el && el.ownerDocument.contains(el), "expected element in the document"),
  toHaveFocus: (el: Element) => result(el.ownerDocument.activeElement === el, `expected focus on ${el.outerHTML}, got ${el.ownerDocument.activeElement?.outerHTML}`),
  toBeDisabled: (el: HTMLButtonElement) => result(el.disabled, `expected ${el.outerHTML} to be disabled`),
  toHaveTextContent: (el: Element | null, text: string) => result(!!el?.textContent?.includes(text), `expected text "${text}", got "${el?.textContent}"`),
});

const people = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "grace", label: "Grace Hopper" },
  { value: "zoe", label: "Zoë Brown", keywords: "zb" },
  { value: "off", label: "Offline", disabled: true },
];

describe("InputGroup", () => {
  it("wraps text addons and keeps the Field wiring", () => {
    const { container } = render(<Field label="Price"><InputGroup prefix="€" suffix="EUR" variant="filled"><Input /></InputGroup></Field>);
    expect(container.querySelectorAll('[data-part="addon"]')).toHaveLength(2);
    expect(screen.getByLabelText("Price")).toHaveClass("mi-input");
    expect(container.querySelector(".mi-input-group")).toHaveAttribute("data-variant", "filled");
  });
});

describe("RangeSlider", () => {
  it("formats the value and fills the track", () => {
    render(<RangeSlider label="Volume" defaultValue={25} format={(v) => `${v}%`} />);
    const slider = screen.getByRole("slider", { name: "Volume" });
    expect(slider).toHaveAttribute("aria-valuetext", "25%");
    expect(slider.style.getPropertyValue("--_fill")).toBe("25%");
    fireEvent.change(slider, { target: { value: "60" } });
    expect(screen.getByText("60%").tagName).toBe("OUTPUT");
  });
});

describe("ColorPicker", () => {
  it("syncs swatches and the hex field", async () => {
    const onValueChange = vi.fn();
    render(<ColorPicker label="Brand" onValueChange={onValueChange} swatches={[{ value: "#0f766e", label: "Jade" }]} />);
    await userEvent.click(screen.getByRole("button", { name: "Jade" }));
    expect(onValueChange).toHaveBeenCalledWith("#0f766e");
    expect(screen.getByRole("button", { name: "Jade" })).toHaveAttribute("aria-pressed", "true");
    const hex = screen.getByLabelText("Brand: hex value");
    await userEvent.clear(hex);
    await userEvent.type(hex, "zz");
    expect(hex).toHaveAttribute("aria-invalid", "true");
  });
});

describe("NumberInput", () => {
  it("steps with the buttons and stops at the bounds", async () => {
    const onValueChange = vi.fn();
    render(<Field label="Guests"><NumberInput defaultValue={2} min={1} max={3} onValueChange={onValueChange} /></Field>);
    const inc = screen.getByRole("button", { name: "Increase" });
    fireEvent.click(inc, { detail: 0 });
    expect(screen.getByLabelText("Guests")).toHaveValue(3);
    expect(inc).toBeDisabled();
    expect(onValueChange).toHaveBeenLastCalledWith(3);
  });
});

describe("StrongPassword", () => {
  it("ticks rules, rates strength and toggles visibility", async () => {
    const onStrengthChange = vi.fn();
    render(<Field label="Password"><StrongPassword rules={["min:10", "number"]} onStrengthChange={onStrengthChange} /></Field>);
    const input = screen.getByLabelText("Password");
    await userEvent.type(input, "fjord-blue-1");
    expect(screen.getByText("Strong")).toBeInTheDocument();
    expect(screen.getByText("A number")).toHaveAttribute("data-met", "true");
    expect(onStrengthChange).toHaveBeenLastCalledWith(expect.objectContaining({ level: "strong" }));
    expect(input.getAttribute("aria-describedby")).toContain(screen.getByRole("list").id);
    await userEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input).toHaveAttribute("type", "text");
  });
});

describe("CharacterCount", () => {
  it("counts and marks overflow invalid without truncating", async () => {
    render(<Field label="Bio"><CharacterCount max={5} /></Field>);
    const field = screen.getByLabelText("Bio");
    await userEvent.type(field, "hello!");
    expect(field).toHaveValue("hello!");
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("6 / 5").parentElement).toHaveAttribute("data-state", "over");
  });
});

describe("PinInput", () => {
  it("advances, pastes and completes", async () => {
    const onComplete = vi.fn();
    render(<PinInput label="Code" length={4} name="code" onComplete={onComplete} />);
    const boxes = screen.getAllByRole("textbox");
    await userEvent.click(boxes[0]!);
    await userEvent.keyboard("4");
    expect(boxes[1]).toHaveFocus();
    await userEvent.paste("2 7 1");
    expect(boxes.map((b) => (b as HTMLInputElement).value).join("")).toBe("4271");
    expect(onComplete).toHaveBeenCalledWith("4271");
    expect(screen.getByRole("group", { name: "Code" }).querySelector<HTMLInputElement>('input[type="hidden"]')!.value).toBe("4271");
    await userEvent.keyboard("{Backspace}{Backspace}");
    expect(boxes[2]).toHaveFocus();
  });
});

describe("Repeater", () => {
  it("adds and removes rows and manages focus", async () => {
    render(<Repeater max={2}>{(i, key) => <Input aria-label={`Email ${i + 1}`} data-key={key} />}</Repeater>);
    expect(screen.getByRole("button", { name: "Remove row 1" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: /Add another/ }));
    expect(screen.getByLabelText("Email 2")).toHaveFocus();
    expect(screen.getByRole("button", { name: /Add another/ })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Remove row 2" }));
    expect(screen.getByLabelText("Email 1")).toHaveFocus();
    expect(screen.getByText(/Row removed/)).toBeInTheDocument();
  });
});

describe("SearchBox", () => {
  it("clears with the button or Escape and focuses on the shortcut", async () => {
    render(<><button>elsewhere</button><SearchBox aria-label="Search" shortcut="/" /></>);
    const input = screen.getByRole("searchbox", { name: "Search" });
    await userEvent.type(input, "card");
    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
    await userEvent.type(input, "x{Escape}");
    expect(input).toHaveValue("");
    screen.getByRole("button", { name: "elsewhere" }).focus();
    await userEvent.keyboard("/");
    expect(input).toHaveFocus();
  });
});

describe("FileInput", () => {
  it("lists files and leaves out ones that break the rules", async () => {
    const onFilesChange = vi.fn();
    const { container } = render(<FileInput multiple accept=".txt" maxSize={10} onFilesChange={onFilesChange} aria-label="Files" />);
    await userEvent.upload(container.querySelector<HTMLInputElement>('input[type="file"]')!, [new File(["hi"], "a.txt", { type: "text/plain" }), new File(["x".repeat(20)], "b.txt", { type: "text/plain" })]);
    expect(onFilesChange).toHaveBeenLastCalledWith([expect.objectContaining({ name: "a.txt" })]);
    expect(screen.getByText(/Too large/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Remove a.txt" }));
    expect(onFilesChange).toHaveBeenLastCalledWith([]);
  });
});

describe("Combobox", () => {
  it("follows the ARIA combobox pattern", async () => {
    const onValueChange = vi.fn();
    render(<Field label="Assignee"><Combobox options={people} onValueChange={onValueChange} name="who" /></Field>);
    const input = screen.getByRole("combobox", { name: "Assignee" });
    await userEvent.type(input, "zb");
    expect(input).toHaveAttribute("aria-expanded", "true");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Zoë Brown"]);
    expect(input.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option").id);
    await userEvent.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("zoe");
    expect(input).toHaveValue("Zoë Brown");
    expect(input).toHaveAttribute("aria-expanded", "false");
    await userEvent.clear(input);
    await userEvent.type(input, "qq");
    expect(screen.getByText("No results")).toBeInTheDocument();
  });

  it("skips disabled options with the arrow keys", async () => {
    render(<Combobox label="Who" options={people} />);
    const input = screen.getByRole("combobox", { name: "Who" });
    await userEvent.click(input);
    await userEvent.keyboard("{ArrowUp}");
    expect(document.getElementById(input.getAttribute("aria-activedescendant")!)).toHaveTextContent("Zoë Brown");
  });

  it("collects chips in multiple mode", async () => {
    function Multi() {
      const [v, setV] = useState<string[]>(["ada"]);
      return <Combobox multiple label="People" options={people} value={v} onValueChange={setV} name="people" />;
    }
    const { container } = render(<Multi />);
    const input = screen.getByRole("combobox", { name: "People" });
    expect(screen.getByRole("listbox", { hidden: true })).toHaveAttribute("aria-multiselectable", "true");
    await userEvent.type(input, "grace{Enter}");
    expect([...container.querySelectorAll('[data-part="chip"] > span')].map((c) => c.textContent)).toEqual(["Ada Lovelace", "Grace Hopper"]);
    expect(container.querySelectorAll('input[type="hidden"][name="people"]')).toHaveLength(2);
    await userEvent.keyboard("{Backspace}");
    expect(container.querySelectorAll('[data-part="chip"]')).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "Remove Ada Lovelace" }));
    expect(container.querySelectorAll('[data-part="chip"]')).toHaveLength(0);
  });
});

describe("TimePicker", () => {
  it("offers slots and parses typed times", async () => {
    const onValueChange = vi.fn();
    render(<Field label="Starts"><TimePicker min="09:00" max="10:00" onValueChange={onValueChange} /></Field>);
    const input = screen.getByRole("combobox", { name: "Starts" });
    await userEvent.click(input);
    expect(screen.getAllByRole("option").map((o) => o.textContent!.replace(/\s/u, " "))).toEqual(["9:00 AM", "9:30 AM", "10:00 AM"]);
    await userEvent.type(input, "7:45 pm{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("19:45");
    expect((input as HTMLInputElement).value.replace(/\s/u, " ")).toBe("7:45 PM");
    await userEvent.clear(input);
    await userEvent.type(input, "930{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith("09:30");
  });
});
