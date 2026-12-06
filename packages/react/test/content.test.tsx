import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AvatarGroup, Calendar, Collapse, DatePicker, Legend, Marquee, Rating, Tree, TreeBranch, TreeLeaf, UploadItem, UploadList } from "../src/index.ts";

afterEach(cleanup);

describe("AvatarGroup", () => {
  it("caps the avatars and announces the rest", () => {
    render(<AvatarGroup label="Team" max={2} people={[{ name: "Sara Karimi" }, { name: "Leo Park" }, { name: "Mina Rahimi" }, { name: "Ana Diaz" }]} />);
    expect(screen.getByRole("group", { name: "Team" }).querySelectorAll(".mi-avatar")).toHaveLength(3);
    expect(screen.getByRole("img", { name: "2 more" })).toBeTruthy();
  });
});

describe("Collapse", () => {
  it("toggles the panel and swaps the label", async () => {
    render(<Collapse label="Read more" openLabel="Read less">Hidden text</Collapse>);
    const trigger = screen.getByRole("button", { name: "Read more" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await userEvent.click(trigger);
    expect(screen.getByRole("button", { name: "Read less" }).getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("Hidden text").closest("[data-part=panel]")?.hasAttribute("hidden")).toBe(false);
  });
});

describe("Rating", () => {
  it("uses native radios and reports the value", async () => {
    const onChange = vi.fn();
    render(<Rating label="Your rating" defaultValue={3} onChange={onChange} />);
    expect(screen.getByRole("group", { name: "Your rating" })).toBeTruthy();
    expect((screen.getByLabelText("3 of 5 stars") as HTMLInputElement).checked).toBe(true);
    await userEvent.click(screen.getByLabelText("5 of 5 stars"));
    expect(onChange).toHaveBeenCalledWith(5);
  });

  it("renders a read-only value as one image", () => {
    render(<Rating label="Average" readOnly value={4.5} />);
    expect(screen.getByRole("img", { name: "Average: 4.5 of 5 stars" })).toBeTruthy();
  });
});

describe("Legend and upload list", () => {
  it("renders tones and custom colours", () => {
    const { container } = render(<Legend items={[{ label: "Paid", tone: "success" }, { label: "Custom", color: "rebeccapurple" }]} />);
    const swatches = container.querySelectorAll<HTMLElement>("[data-part=swatch]");
    expect(swatches[0]!.dataset.tone).toBe("success");
    expect(swatches[1]!.style.getPropertyValue("--mi-legend-color")).toBe("rebeccapurple");
  });

  it("shows progress, completion and errors", () => {
    render(
      <UploadList>
        <UploadItem name="a.pdf" progress={40} />
        <UploadItem name="b.pdf" state="complete" />
        <UploadItem name="c.pdf" state="error" error="Too large" />
      </UploadList>,
    );
    expect(screen.getByRole("progressbar", { name: "a.pdf: 40%" })).toBeTruthy();
    expect(screen.getByText("Complete")).toBeTruthy();
    expect(screen.getByText("Too large")).toBeTruthy();
  });
});

describe("Tree and marquee", () => {
  it("nests details and marks the current leaf", () => {
    render(
      <Tree>
        <TreeBranch label="src" defaultOpen>
          <TreeLeaf label="index.ts" href="#index" current />
        </TreeBranch>
      </Tree>,
    );
    expect(screen.getByRole("link", { name: "index.ts" }).getAttribute("aria-current")).toBe("page");
  });

  it("hides the duplicated marquee track from assistive tech", () => {
    const { container } = render(<Marquee label="Customers"><span>Acme</span></Marquee>);
    const tracks = container.querySelectorAll("[data-part=track]");
    expect(tracks).toHaveLength(2);
    expect(tracks[1]!.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("Calendar", () => {
  it("selects a day and moves focus with the keyboard", async () => {
    const onChange = vi.fn();
    render(<Calendar locale="en-GB" defaultValue="2026-03-10" onChange={onChange} />);
    expect(screen.getByText("March 2026")).toBeTruthy();
    const day = screen.getByRole("button", { name: /10 March 2026/ });
    expect(day.getAttribute("aria-pressed")).toBe("true");
    expect(day.tabIndex).toBe(0);
    day.focus();
    fireEvent.keyDown(day, { key: "ArrowDown" });
    expect(document.activeElement?.getAttribute("data-date")).toBe("2026-03-17");
    fireEvent.keyDown(document.activeElement!, { key: "PageDown" });
    expect(screen.getByText("April 2026")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /20 April 2026/ }));
    expect(onChange).toHaveBeenCalledWith("2026-04-20");
  });

  it("disables days outside min and max", () => {
    render(<Calendar locale="en-GB" defaultValue="2026-03-10" min="2026-03-05" max="2026-03-20" />);
    expect((screen.getByRole("button", { name: / 4 March 2026/ }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: /21 March 2026/ }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Previous month" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("renders on the server", () => {
    expect(renderToString(<Calendar locale="en-US" defaultValue="2026-01-15" />)).toContain("January 2026");
  });
});

describe("DatePicker", () => {
  it("opens the calendar, picks a date and writes an ISO form value", async () => {
    const { container } = render(<DatePicker label="Check-in" name="checkin" locale="en-US" defaultValue="2026-05-01" />);
    const toggle = screen.getByRole("button", { name: "Choose date" });
    await userEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    await userEvent.click(screen.getByRole("button", { name: /May 8, 2026/ }));
    expect((container.querySelector("input[name=checkin]") as HTMLInputElement).value).toBe("2026-05-08");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);
  });
});
