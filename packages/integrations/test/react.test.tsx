import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { useState } from "react";
import { ConfettiButton, RichTextEditor, SortableList } from "../src/react.tsx";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const key = (el: Element, k: string) => el.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));

function Fruit({ onChange }: { onChange: (ids: string[]) => void }) {
  const [items, setItems] = useState([
    { id: "a", name: "Apples" },
    { id: "b", name: "Pears" },
    { id: "c", name: "Plums" },
  ]);
  return (
    <SortableList
      label="Fruit"
      items={items}
      getId={(i) => i.id}
      getLabel={(i) => i.name}
      onReorder={(next) => {
        setItems(next);
        onChange(next.map((i) => i.id));
      }}
    />
  );
}

describe("SortableList", () => {
  it("renders labelled handles and applies keyboard reorders through React state", async () => {
    const onChange = vi.fn();
    const { container } = render(<Fruit onChange={onChange} />);
    const list = container.querySelector("ul")!;
    expect(list.getAttribute("aria-label")).toBe("Fruit");
    const handle = container.querySelector<HTMLButtonElement>('[data-id="a"] [data-part="handle"]')!;
    expect(handle.getAttribute("aria-label")).toBe("Reorder Apples");
    // Wait for the sorter to bind (dynamic import).
    await waitFor(() => expect(container.querySelector("[data-mi-sortable-live]")).not.toBeNull());
    await new Promise((r) => setTimeout(r, 50));
    handle.focus();
    act(() => {
      key(handle, " ");
      key(handle, "ArrowDown");
      key(handle, " ");
    });
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(["b", "a", "c"]));
    expect([...list.children].map((li) => (li as HTMLElement).dataset.id)).toEqual(["b", "a", "c"]);
    expect(container.querySelectorAll("[data-mi-sortable-live]")).toHaveLength(1);
    expect(document.activeElement).toBe(container.querySelector('[data-id="a"] [data-part="handle"]'));
  });
});

describe("RichTextEditor", () => {
  it("renders a labelled toolbar with one tab stop and mounts the editor", async () => {
    const onChange = vi.fn();
    const { container } = render(<RichTextEditor label="Release notes" name="notes" defaultValue="<p>Hi</p>" onChange={onChange} />);
    const toolbar = container.querySelector('[role="toolbar"]')!;
    expect(toolbar.getAttribute("aria-label")).toBe("Release notes formatting");
    const buttons = [...toolbar.querySelectorAll("button")];
    expect(buttons.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    expect(buttons[0]!.getAttribute("aria-label")).toBe("Bold");
    expect(toolbar.querySelectorAll('[role="separator"]').length).toBe(3);
    await waitFor(() => expect(container.querySelector('[role="textbox"]')?.getAttribute("aria-label")).toBe("Release notes"));
    expect(container.querySelector<HTMLInputElement>('input[name="notes"]')!.value).toBe("<p>Hi</p>");
  });
});

describe("ConfettiButton", () => {
  it("reports a skipped burst under reduced motion", async () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q.includes("reduce"), addEventListener() {}, removeEventListener() {} }));
    const onCelebrate = vi.fn();
    const { getByRole } = render(<ConfettiButton onCelebrate={onCelebrate}>Ship it</ConfettiButton>);
    const button = getByRole("button", { name: "Ship it" });
    expect(button.className).toBe("mi-button");
    expect(button.dataset.intent).toBe("primary");
    button.click();
    await waitFor(() => expect(onCelebrate).toHaveBeenCalledWith(false));
  });
});
