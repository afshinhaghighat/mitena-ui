import { Component, provideZonelessChangeDetection, signal, type Type } from "@angular/core";
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { FormsModule } from "@angular/forms";
import { describe, expect, it } from "vitest";
import { MsBadge, MsBreadcrumb, MsButton, MsCallout, MsCard, MsCardFooter, MsCheckbox, MsDialog, MsDialogFooter, MsField, MsInput, MsSwitch, MsTabPanel, MsTabs, MsThemeScope, provideMotifspan } from "../dist/index.js";

async function render<T>(component: Type<T>, providers: unknown[] = []): Promise<ComponentFixture<T>> {
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
  const fixture = TestBed.createComponent(component);
  await fixture.whenStable();
  return fixture;
}
const q = <E extends Element = HTMLElement>(f: ComponentFixture<unknown>, s: string) => (f.nativeElement as HTMLElement).querySelector<E>(s)!;

describe("MsButton", () => {
  it("renders contract variants and loading state", async () => {
    let clicks = 0;
    @Component({ imports: [MsButton], template: `<button msButton intent="danger" size="lg" [loading]="loading()" (click)="hit()">Delete</button>` })
    class Host {
      loading = signal(false);
      hit() {
        clicks++;
      }
    }
    const f = await render(Host);
    const button = q<HTMLButtonElement>(f, "button");
    expect(button.className).toBe("ms-button");
    expect(button.dataset.intent).toBe("danger");
    expect(button.dataset.size).toBe("lg");
    expect(button.getAttribute("type")).toBe("button");
    button.click();
    expect(clicks).toBe(1);
    f.componentInstance.loading.set(true);
    await f.whenStable();
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.querySelector(".ms-visually-hidden")!.textContent).toBe("Loading");
    button.click();
    expect(clicks).toBe(1);
  });

  it("falls back to contract defaults", async () => {
    @Component({ imports: [MsButton, MsBadge], template: `<button msButton>Save</button><ms-badge tone="success" dot>Paid</ms-badge>` })
    class Host {}
    const f = await render(Host);
    expect(q(f, "button").dataset.intent).toBe("primary");
    expect(q(f, "button").dataset.size).toBe("md");
    expect(q(f, "ms-badge").dataset.tone).toBe("success");
    expect(q(f, "ms-badge [data-part=dot]")).not.toBeNull();
  });
});

describe("MsCard and MsCallout", () => {
  it("renders parts and live roles", async () => {
    @Component({
      imports: [MsCard, MsCardFooter, MsCallout, MsButton],
      template: `<ms-card title="Starter" [headingLevel]="2">Body<div msCardFooter><button msButton>Go</button></div></ms-card>
        <ms-callout tone="danger" title="Build failed" live>Two tokens are missing.</ms-callout>`,
    })
    class Host {}
    const f = await render(Host);
    expect(q(f, "ms-card h2[data-part=title]").textContent).toBe("Starter");
    expect(q(f, "ms-card [data-part=body]").textContent).toBe("Body");
    expect(q(f, "ms-card [data-part=footer] button")).not.toBeNull();
    expect(q(f, "ms-callout").getAttribute("role")).toBe("alert");
    expect(q(f, "ms-callout [data-part=title]").textContent).toBe("Build failed");
  });
});

describe("MsField", () => {
  it("wires label, hint and error to the control and works with ngModel", async () => {
    @Component({
      imports: [MsField, MsInput, FormsModule],
      template: `<ms-field label="Email" hint="Work address" [error]="error()" required><input msInput type="email" [(ngModel)]="email" /></ms-field>`,
    })
    class Host {
      email = "leila@example.com";
      error = signal<string | null>(null);
    }
    const f = await render(Host);
    await f.whenStable();
    const input = q<HTMLInputElement>(f, "input");
    const label = q<HTMLLabelElement>(f, "label");
    expect(input.className).toContain("ms-input");
    expect(label.htmlFor).toBe(input.id);
    expect(input.getAttribute("aria-describedby")).toBe(`${input.id}-hint`);
    expect(input.hasAttribute("required")).toBe(true);
    expect(input.value).toBe("leila@example.com");
    input.value = "new@example.com";
    input.dispatchEvent(new Event("input"));
    expect(f.componentInstance.email).toBe("new@example.com");
    f.componentInstance.error.set("Enter a valid address");
    await f.whenStable();
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(`${input.id}-error ${input.id}-hint`);
    expect(q(f, ".ms-field").hasAttribute("data-invalid")).toBe(true);
  });

  it("binds MsCheckbox and MsSwitch two-way and through forms", async () => {
    @Component({
      imports: [MsCheckbox, MsSwitch, FormsModule],
      template: `<ms-checkbox label="Select all" [(checked)]="all" indeterminate /><ms-switch label="Compact" [(ngModel)]="compact" />`,
    })
    class Host {
      all = signal(false);
      compact = true;
    }
    const f = await render(Host);
    await f.whenStable();
    const [box, sw] = Array.from((f.nativeElement as HTMLElement).querySelectorAll("input"));
    expect(box!.getAttribute("aria-checked")).toBe("mixed");
    expect(box!.indeterminate).toBe(true);
    expect(sw!.getAttribute("role")).toBe("switch");
    expect(sw!.checked).toBe(true);
    box!.click();
    expect(f.componentInstance.all()).toBe(true);
    sw!.click();
    expect(f.componentInstance.compact).toBe(false);
  });
});

describe("MsTabs", () => {
  it("moves with the keyboard, skips disabled tabs and shows the projected panel", async () => {
    @Component({
      imports: [MsTabs, MsTabPanel],
      template: `<ms-tabs label="Settings" [items]="items" [(value)]="tab">
        <ng-template msTabPanel="profile">Profile panel</ng-template>
        <ng-template msTabPanel="team">Team panel</ng-template>
        <ng-template msTabPanel="billing">Billing panel</ng-template>
      </ms-tabs>`,
    })
    class Host {
      tab = signal<string | undefined>(undefined);
      items = [
        { value: "profile", label: "Profile" },
        { value: "team", label: "Team", disabled: true },
        { value: "billing", label: "Billing" },
      ];
    }
    const f = await render(Host);
    const tabs = Array.from((f.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>("[role=tab]"));
    expect(tabs[0]!.getAttribute("aria-selected")).toBe("true");
    expect(q(f, "[role=tabpanel]:not([hidden])").textContent!.trim()).toBe("Profile panel");
    tabs[0]!.focus();
    tabs[0]!.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }));
    await f.whenStable();
    expect(f.componentInstance.tab()).toBe("billing");
    expect(document.activeElement).toBe(tabs[2]);
    expect(q(f, "[role=tabpanel]:not([hidden])").textContent!.trim()).toBe("Billing panel");
    tabs[2]!.dispatchEvent(new KeyboardEvent("keydown", { key: "Home", bubbles: true }));
    await f.whenStable();
    expect(f.componentInstance.tab()).toBe("profile");
  });
});

describe("MsBreadcrumb and MsThemeScope", () => {
  it("localizes from the scope and marks the current page", async () => {
    @Component({
      imports: [MsBreadcrumb, MsThemeScope],
      template: `<div msThemeScope theme="dark" brand="pomegranate" locale="fa" root><ms-breadcrumb [items]="[{ label: 'خانه', href: '/' }, { label: 'تنظیمات' }]" /></div>`,
    })
    class Host {}
    const f = await render(Host);
    const scope = q(f, "[msThemeScope]");
    expect(scope.dataset.msTheme).toBe("dark");
    expect(scope.dataset.msBrand).toBe("pomegranate");
    expect(scope.getAttribute("dir")).toBe("rtl");
    expect(scope.getAttribute("lang")).toBe("fa");
    expect(scope.classList.contains("ms-root")).toBe(true);
    expect(q(f, "nav").getAttribute("aria-label")).not.toBe("Breadcrumb");
    expect(q(f, "[aria-current=page]").textContent).toBe("تنظیمات");
  });

  it("uses app-wide strings from provideMotifspan", async () => {
    @Component({ imports: [MsBreadcrumb], template: `<ms-breadcrumb [items]="[{ label: 'Start' }]" />` })
    class Host {}
    const f = await render(Host, [provideMotifspan({ locale: "de" })]);
    expect(q(f, "nav").getAttribute("aria-label")).toBe("Brotkrümelnavigation");
  });
});

describe("MsDialog", () => {
  it("opens, closes with the close button and reports why", async () => {
    const reasons: string[] = [];
    @Component({
      imports: [MsDialog, MsDialogFooter, MsButton],
      template: `<button msButton id="trigger" (click)="dlg.show()" [attr.aria-expanded]="dlg.open()">Invite</button>
        <ms-dialog #dlg title="Invite a teammate" description="They get an email." (dismissed)="reasons.push($event)">
          <p>Body</p>
          <div msDialogFooter><button msButton (click)="dlg.close()">Done</button></div>
        </ms-dialog>`,
    })
    class Host {
      reasons = reasons;
    }
    const f = await render(Host);
    const dialog = q<HTMLDialogElement>(f, "dialog");
    expect(dialog.getAttribute("aria-labelledby")).toBe(q(f, "[data-part=title]").id);
    expect(dialog.getAttribute("aria-describedby")).toBe(q(f, "[data-part=description]").id);
    expect(q(f, "[data-part=footer] button")).not.toBeNull();
    q<HTMLButtonElement>(f, "#trigger").click();
    await f.whenStable();
    expect(dialog.open).toBe(true);
    expect(q(f, "#trigger").getAttribute("aria-expanded")).toBe("true");
    q<HTMLButtonElement>(f, "[data-part=close]").click();
    await f.whenStable();
    expect(dialog.open).toBe(false);
    expect(reasons).toEqual(["close-button"]);
  });

  it("follows a two-way open binding and treats Escape as a dismissal", async () => {
    @Component({ imports: [MsDialog], template: `<ms-dialog title="Confirm" [(open)]="open" [closeOnEscape]="true">Sure?</ms-dialog>` })
    class Host {
      open = signal(true);
    }
    const f = await render(Host);
    await f.whenStable();
    const dialog = q<HTMLDialogElement>(f, "dialog");
    expect(dialog.open).toBe(true);
    dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
    await f.whenStable();
    expect(f.componentInstance.open()).toBe(false);
    expect(dialog.open).toBe(false);
  });
});
