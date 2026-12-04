// @vitest-environment node
import { Component, provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication, type BootstrapContext } from "@angular/platform-browser";
import { provideServerRendering, renderApplication } from "@angular/platform-server";
import { describe, expect, it } from "vitest";
import { MsButton, MsDialog, MsField, MsInput, MsTabs, MsTabPanel, MsThemeScope } from "../dist/index.js";

@Component({
  selector: "app-root",
  imports: [MsButton, MsDialog, MsField, MsInput, MsTabs, MsTabPanel, MsThemeScope],
  template: `
    <main msThemeScope theme="dark" locale="fa" root>
      <ms-field label="ایمیل" error="نامعتبر"><input msInput type="email" /></ms-field>
      <ms-tabs label="تنظیمات" [items]="[{ value: 'a', label: 'الف' }, { value: 'b', label: 'ب' }]">
        <ng-template msTabPanel="a">پنل الف</ng-template>
      </ms-tabs>
      <button msButton (click)="dlg.show()">دعوت</button>
      <ms-dialog #dlg title="دعوت">متن</ms-dialog>
    </main>
  `,
})
class App {}

describe("server rendering", () => {
  it("renders the same markup without a DOM", async () => {
    const bootstrap = (context: BootstrapContext) => bootstrapApplication(App, { providers: [provideZonelessChangeDetection(), provideServerRendering()] }, context);
    const html = await renderApplication(bootstrap, { document: "<!doctype html><html><body><app-root></app-root></body></html>", url: "/" });
    expect(html).toMatch(/data-ms-theme="dark"/);
    expect(html).toMatch(/dir="rtl"/);
    expect(html).toMatch(/aria-invalid="true"/);
    expect(html).toMatch(/class="ms-button"/);
    expect(html).toMatch(/<dialog[^>]*class="ms-dialog"/);
    expect(html).toMatch(/aria-label="مسیر راهنما"|role="tablist"/);
    expect(html).toContain("پنل الف");
    expect(html).not.toMatch(/<dialog[^>]* open/);
  });
});
