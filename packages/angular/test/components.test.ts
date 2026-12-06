import { Component, provideZonelessChangeDetection, signal, type Type } from "@angular/core";
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { FormsModule } from "@angular/forms";
import { describe, expect, it } from "vitest";
import { MiBadge, MiBreadcrumb, MiButton, MiCallout, MiCard, MiCardFooter, MiCheckbox, MiDialog, MiDialogFooter, MiField, MiInput, MiSwitch, MiTabPanel, MiTabs, MiThemeScope, provideMitena } from "../dist/index.js";

async function render<T>(component: Type<T>, providers: unknown[] = []): Promise<ComponentFixture<T>> {
  TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection(), ...(providers as never[])] });
  const fixture = TestBed.createComponent(component);
  await fixture.whenStable();
  return fixture;
}
const q = <E extends Element = HTMLElement>(f: ComponentFixture<unknown>, s: string) => (f.nativeElement as HTMLElement).querySelector<E>(s)!;

describe("MiButton", () => {
  it("renders contract variants and loading state", async () => {
    let clicks = 0;
    @Component({ imports: [MiButton], template: `<button miButton intent="danger" size="lg" [loading]="loading()" (click)="hit()">Delete</button>` })
    class Host {
      loading = signal(false);
      hit() {
        clicks++;
      }
    }
    const f = await render(Host);
    const button = q<HTMLButtonElement>(f, "button");
    expect(button.className).toBe("mi-button");
    expect(button.dataset.intent).toBe("danger");
    expect(button.dataset.size).toBe("lg");
    expect(button.getAttribute("type")).toBe("button");
    button.click();
    expect(clicks).toBe(1);
    f.componentInstance.loading.set(true);
    await f.whenStable();
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.querySelector(".mi-visually-hidden")!.textContent).toBe("Loading");
    button.click();
    expect(clicks).toBe(1);
  });

  it("falls back to contract defaults", async () => {
    @Component({ imports: [MiButton, MiBadge], template: `<button miButton>Save</button><mi-badge tone="success" dot>Paid</mi-badge>` })
    class Host {}
    const f = await render(Host);
    expect(q(f, "button").dataset.intent).toBe("primary");
    expect(q(f, "button").dataset.size).toBe("md");
    expect(q(f, "mi-badge").dataset.tone).toBe("success");
    expect(q(f, "mi-badge [data-part=dot]")).not.toBeNull();
  });
});

describe("MiCard and MiCallout", () => {
  it("renders parts and live roles", async () => {
    @Component({
      imports: [MiCard, MiCardFooter, MiCallout, MiButton],
      template: `<mi-card title="Starter" [headingLevel]="2">Body<div miCardFooter><button miButton>Go</button></div></mi-card>
        <mi-callout tone="danger" title="Build failed" live>Two tokens are missing.</mi-callout>`,
    })
    class Host {}
    const f = await render(Host);
    expect(q(f, "mi-card h2[data-part=title]").textContent).toBe("Starter");
    expect(q(f, "mi-card [data-part=body]").textContent).toBe("Body");
    expect(q(f, "mi-card [data-part=footer] button")).not.toBeNull();
    expect(q(f, "mi-callout").getAttribute("role")).toBe("alert");
    expect(q(f, "mi-callout [data-part=title]").textContent).toBe("Build failed");
  });
});

describe("MiField", () => {
  it("wires label, hint and error to the control and works with ngModel", async () => {
    @Component({
      imports: [MiField, MiInput, FormsModule],
      template: `<mi-field label="Email" hint="Work address" [error]="error()" required><input miInput type="email" [(ngModel)]="email" /></mi-field>`,
    })
    class Host {
      email = "leila@example.com";
      error = signal<string | null>(null);
    }
    const f = await render(Host);
    await f.whenStable();
    const input = q<HTMLInputElement>(f, "input");
    const label = q<HTMLLabelElement>(f, "label");
    expect(input.className).toContain("mi-input");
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
    expect(q(f, ".mi-field").hasAttribute("data-invalid")).toBe(true);
  });

  it("binds MiCheckbox and MiSwitch two-way and through forms", async () => {
    @Component({
      imports: [MiCheckbox, MiSwitch, FormsModule],
      template: `<mi-checkbox label="Select all" [(checked)]="all" indeterminate /><mi-switch label="Compact" [(ngModel)]="compact" />`,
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

describe("MiTabs", () => {
  it("moves with the keyboard, skips disabled tabs and shows the projected panel", async () => {
    @Component({
      imports: [MiTabs, MiTabPanel],
      template: `<mi-tabs label="Settings" [items]="items" [(value)]="tab">
        <ng-template miTabPanel="profile">Profile panel</ng-template>
        <ng-template miTabPanel="team">Team panel</ng-template>
        <ng-template miTabPanel="billing">Billing panel</ng-template>
      </mi-tabs>`,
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

describe("MiBreadcrumb and MiThemeScope", () => {
  it("localizes from the scope and marks the current page", async () => {
    @Component({
      imports: [MiBreadcrumb, MiThemeScope],
      template: `<div miThemeScope theme="dark" brand="pomegranate" locale="fa" root><mi-breadcrumb [items]="[{ label: 'خانه', href: '/' }, { label: 'تنظیمات' }]" /></div>`,
    })
    class Host {}
    const f = await render(Host);
    const scope = q(f, "[miThemeScope]");
    expect(scope.dataset.miTheme).toBe("dark");
    expect(scope.dataset.miBrand).toBe("pomegranate");
    expect(scope.getAttribute("dir")).toBe("rtl");
    expect(scope.getAttribute("lang")).toBe("fa");
    expect(scope.classList.contains("mi-root")).toBe(true);
    expect(q(f, "nav").getAttribute("aria-label")).not.toBe("Breadcrumb");
    expect(q(f, "[aria-current=page]").textContent).toBe("تنظیمات");
  });

  it("uses app-wide strings from provideMitena", async () => {
    @Component({ imports: [MiBreadcrumb], template: `<mi-breadcrumb [items]="[{ label: 'Start' }]" />` })
    class Host {}
    const f = await render(Host, [provideMitena({ locale: "de" })]);
    expect(q(f, "nav").getAttribute("aria-label")).toBe("Brotkrümelnavigation");
  });
});

describe("MiDialog", () => {
  it("opens, closes with the close button and reports why", async () => {
    const reasons: string[] = [];
    @Component({
      imports: [MiDialog, MiDialogFooter, MiButton],
      template: `<button miButton id="trigger" (click)="dlg.show()" [attr.aria-expanded]="dlg.open()">Invite</button>
        <mi-dialog #dlg title="Invite a teammate" description="They get an email." (dismissed)="reasons.push($event)">
          <p>Body</p>
          <div miDialogFooter><button miButton (click)="dlg.close()">Done</button></div>
        </mi-dialog>`,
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
    @Component({ imports: [MiDialog], template: `<mi-dialog title="Confirm" [(open)]="open" [closeOnEscape]="true">Sure?</mi-dialog>` })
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
