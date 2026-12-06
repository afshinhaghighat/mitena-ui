import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button, ContextMenu, Popover } from "../src/index.ts";
import "./dom-matchers.ts";

afterEach(cleanup);

describe("ContextMenu", () => {
  function Demo({ onOpen }: { onOpen: () => void }) {
    const [grid, setGrid] = useState(false);
    return (
      <ContextMenu label="File actions" items={[
        { label: "Open", onSelect: onOpen, shortcut: "Ctrl O" },
        { label: "Locked", disabled: true },
        { type: "separator" },
        { type: "checkbox", label: "Show grid", checked: grid, onCheckedChange: setGrid },
        { label: "Delete", intent: "danger" },
      ]}>
        <p>hero.png</p>
      </ContextMenu>
    );
  }

  it("opens on right-click and runs the picked item", async () => {
    const onOpen = vi.fn();
    render(<Demo onOpen={onOpen} />);
    const menu = screen.getByRole("menu", { hidden: true });
    expect(menu.hidden).toBe(true);
    fireEvent.contextMenu(screen.getByText("hero.png"), { clientX: 30, clientY: 40 });
    expect(menu.hidden).toBe(false);
    expect(screen.getByRole("menuitem", { name: /Open/ })).toHaveFocus();
    expect(screen.getByRole("menuitem", { name: /Open/ })).toHaveAttribute("aria-keyshortcuts", "Ctrl+O");
    await userEvent.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitemcheckbox", { name: "Show grid" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(menu.hidden).toBe(true);
    fireEvent.contextMenu(screen.getByText("hero.png"));
    expect(screen.getByRole("menuitemcheckbox", { name: "Show grid" })).toHaveAttribute("aria-checked", "true");
    await userEvent.click(screen.getByRole("menuitem", { name: /Open/ }));
    expect(onOpen).toHaveBeenCalled();
  });

  it("opens with Shift+F10 and returns focus on Escape", async () => {
    render(<Demo onOpen={() => {}} />);
    const target = screen.getByText("hero.png").parentElement!;
    target.focus();
    await userEvent.keyboard("{Shift>}{F10}{/Shift}");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await userEvent.keyboard("d");
    expect(screen.getByRole("menuitem", { name: /Delete/ })).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(target).toHaveFocus();
  });
});

describe("Popover", () => {
  it("wires the trigger, moves focus in and closes on Escape", async () => {
    const onOpenChange = vi.fn();
    render(
      <Popover title="Share" onOpenChange={onOpenChange} trigger={<Button>Share</Button>}>
        <input aria-label="Email" />
      </Popover>,
    );
    const trigger = screen.getByRole("button", { name: "Share" });
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "Share" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("closes from the close button and on outside clicks", async () => {
    render(<><button>outside</button><Popover title="Display" trigger={<Button>Display</Button>}><p>Body</p></Popover></>);
    await userEvent.click(screen.getByRole("button", { name: "Display" }));
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Display" }));
    await userEvent.click(screen.getByRole("button", { name: "outside" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
