import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { Button, Checkbox, DataTable, Dialog, ErrorSummary, Field, Input, MotifspanProvider, Pagination, Tabs, ThemeScope, paginationRange } from "../src/index.ts";

afterEach(cleanup);

describe("Button", () => {
  it("renders variants as data hooks and forwards native attributes", () => {
    render(<Button intent="danger" size="lg" name="delete" form="f1">Delete</Button>);
    const button = screen.getByRole("button", { name: "Delete" });
    expect(button.dataset.intent).toBe("danger");
    expect(button.dataset.size).toBe("lg");
    expect(button.getAttribute("name")).toBe("delete");
    expect(button.getAttribute("type")).toBe("button");
  });

  it("stays focusable but inert while loading and announces it in the locale", async () => {
    const onClick = vi.fn();
    render(
      <MotifspanProvider locale="de">
        <Button loading onClick={onClick}>Save</Button>
      </MotifspanProvider>,
    );
    const button = screen.getByRole("button");
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.textContent).toContain("Wird geladen");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("Dialog", () => {
  it("opens from its trigger, moves focus inside and restores it on close", async () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog title="Invite teammate" description="They get an email." trigger={<Button>Invite</Button>} onOpenChange={onOpenChange}>
        <Field label="Email"><Input type="email" /></Field>
      </Dialog>,
    );
    const trigger = screen.getByRole("button", { name: "Invite" });
    trigger.focus();
    await userEvent.click(trigger);
    const dialog = document.querySelector("dialog")!;
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute("aria-labelledby")).toBe(screen.getByText("Invite teammate").id);
    expect(document.activeElement).toBe(screen.getByLabelText("Email"));
    await userEvent.click(screen.getByRole("button", { name: "Close", hidden: true }));
    expect(dialog.open).toBe(false);
    expect(onOpenChange).toHaveBeenLastCalledWith(false, "close-button");
    expect(document.activeElement).toBe(trigger);
  });

  it("is controllable and respects closeOnEscape", () => {
    function Controlled() {
      const [open, setOpen] = useState(true);
      return <Dialog title="Locked" open={open} onOpenChange={setOpen} closeOnEscape={false}>Body</Dialog>;
    }
    render(<Controlled />);
    const dialog = document.querySelector("dialog")!;
    expect(dialog.open).toBe(true);
    act(() => {
      dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    });
    expect(dialog.open).toBe(true);
  });

  it("inherits theme and direction from the scope it is rendered in", () => {
    render(
      <ThemeScope theme="dark" locale="fa">
        <Dialog title="عنوان" defaultOpen>متن</Dialog>
      </ThemeScope>,
    );
    const dialog = document.querySelector("dialog")!;
    expect(dialog.closest("[data-ms-theme]")?.getAttribute("data-ms-theme")).toBe("dark");
    expect(dialog.closest("[dir]")?.getAttribute("dir")).toBe("rtl");
    expect(screen.getByRole("button", { name: "بستن", hidden: true })).toBeTruthy();
  });
});

describe("forms", () => {
  it("wires label, hint, error and required state to the control", () => {
    render(
      <Field label="Company" hint="As on your invoice" error="Enter a company name" required>
        <Input name="company" />
      </Field>,
    );
    const input = screen.getByLabelText(/Company/);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.hasAttribute("required")).toBe(true);
    const describedBy = input.getAttribute("aria-describedby")!.split(" ");
    expect(describedBy.map((id) => document.getElementById(id)?.textContent)).toEqual(["Enter a company name", "As on your invoice"]);
  });

  it("supports indeterminate checkboxes and focuses the error summary", () => {
    render(
      <>
        <Checkbox label="All" indeterminate readOnly />
        <ErrorSummary errors={[{ fieldId: "email", message: "Enter your email" }]} />
      </>,
    );
    expect((screen.getByLabelText("All") as HTMLInputElement).indeterminate).toBe(true);
    expect(document.activeElement).toBe(screen.getByRole("alert"));
    expect(screen.getByRole("link", { name: "Enter your email" }).getAttribute("href")).toBe("#email");
  });
});

describe("Tabs", () => {
  it("moves selection with arrow keys and keeps one tab in the tab order", async () => {
    render(<Tabs label="Settings" items={[{ value: "a", label: "Profile", content: "P" }, { value: "b", label: "Billing", content: "B", disabled: true }, { value: "c", label: "Team", content: "T" }]} />);
    const [profile, , team] = screen.getAllByRole("tab");
    profile!.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(team!.getAttribute("aria-selected")).toBe("true");
    expect(document.activeElement).toBe(team);
    expect(screen.getAllByRole("tab").filter((t) => t.tabIndex === 0)).toHaveLength(1);
    expect(screen.getByRole("tabpanel").textContent).toBe("T");
  });
});

describe("DataTable", () => {
  const rows = [
    { id: "A-10", customer: "Zoë", total: 30 },
    { id: "A-9", customer: "Ana", total: 120 },
  ];
  const columns = [
    { key: "id", header: "Order", sortable: true, rowHeader: true },
    { key: "customer", header: "Customer", sortable: true },
    { key: "total", header: "Total", sortable: true, align: "end" as const },
  ];

  it("sorts with aria-sort and announces the change", async () => {
    render(<DataTable caption="Orders" columns={columns} rows={rows} getRowId={(r) => r.id} />);
    await userEvent.click(screen.getByRole("button", { name: "Order" }));
    expect(screen.getByRole("columnheader", { name: "Order" }).getAttribute("aria-sort")).toBe("ascending");
    expect(screen.getAllByRole("rowheader").map((c) => c.textContent)).toEqual(["A-9", "A-10"]);
    expect(screen.getByRole("status").textContent).toBe("Order, sorted ascending");
    await userEvent.click(screen.getByRole("button", { name: "Total" }));
    await userEvent.click(screen.getByRole("button", { name: "Total" }));
    expect(screen.getAllByRole("rowheader").map((c) => c.textContent)).toEqual(["A-9", "A-10"]);
  });

  it("selects rows, shows bulk actions and a tri-state select-all", async () => {
    const onSelectionChange = vi.fn();
    render(<DataTable caption="Orders" columns={columns} rows={rows} getRowId={(r) => r.id} selectable onSelectionChange={onSelectionChange} bulkActions={(ids) => <Button>Archive {ids.length}</Button>} />);
    await userEvent.click(screen.getByLabelText("Select row A-10"));
    expect((screen.getByLabelText("Select all rows") as HTMLInputElement).indeterminate).toBe(true);
    expect(screen.getByRole("button", { name: "Archive 1" })).toBeTruthy();
    await userEvent.click(screen.getByLabelText("Select all rows"));
    expect(onSelectionChange).toHaveBeenLastCalledWith(["A-10", "A-9"]);
  });

  it("shows an empty state", () => {
    render(<DataTable caption="Orders" columns={columns} rows={[]} getRowId={(r: { id: string }) => r.id} empty={<p>No orders yet</p>} />);
    expect(screen.getByText("No orders yet")).toBeTruthy();
  });
});

describe("Pagination", () => {
  it("collapses long ranges", () => {
    expect(paginationRange(5, 20)).toEqual([1, "…", 4, 5, 6, "…", 20]);
    const onPageChange = vi.fn();
    render(<Pagination page={1} pageCount={3} onPageChange={onPageChange} />);
    expect((screen.getByRole("button", { name: "Previous" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Page 3 of 3" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });
});

describe("SSR", () => {
  it("renders on the server without touching the DOM", () => {
    const html = renderToString(
      <ThemeScope theme="light">
        <Dialog title="Hello" trigger={<Button>Open</Button>}>Body</Dialog>
        <Tabs label="T" items={[{ value: "a", label: "A", content: "x" }]} />
        <DataTable caption="Orders" columns={[{ key: "id", header: "ID" }]} rows={[{ id: "1" }]} getRowId={(r) => r.id} />
      </ThemeScope>,
    );
    expect(html).toContain('class="ms-dialog"');
    expect(html).toContain('role="tablist"');
  });
});
