// @vitest-environment node
import { Component, provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication, type BootstrapContext } from "@angular/platform-browser";
import { provideServerRendering, renderApplication } from "@angular/platform-server";
import { describe, expect, it } from "vitest";
import { MiButton, MiDialog, MiField, MiInput, MiTabs, MiTabPanel, MiThemeScope } from "../dist/index.js";

@Component({
  selector: "app-root",
  imports: [MiButton, MiDialog, MiField, MiInput, MiTabs, MiTabPanel, MiThemeScope],
  template: `
    <main miThemeScope theme="dark" locale="fa" root>
      <mi-field label="ایمیل" error="نامعتبر"><input miInput type="email" /></mi-field>
      <mi-tabs label="تنظیمات" [items]="[{ value: 'a', label: 'الف' }, { value: 'b', label: 'ب' }]">
        <ng-template miTabPanel="a">پنل الف</ng-template>
      </mi-tabs>
      <button miButton (click)="dlg.show()">دعوت</button>
      <mi-dialog #dlg title="دعوت">متن</mi-dialog>
    </main>
  `,
})
class App {}

describe("server rendering", () => {
  it("renders the same markup without a DOM", async () => {
    const bootstrap = (context: BootstrapContext) => bootstrapApplication(App, { providers: [provideZonelessChangeDetection(), provideServerRendering()] }, context);
    const html = await renderApplication(bootstrap, { document: "<!doctype html><html><body><app-root></app-root></body></html>", url: "/" });
    expect(html).toMatch(/data-mi-theme="dark"/);
    expect(html).toMatch(/dir="rtl"/);
    expect(html).toMatch(/aria-invalid="true"/);
    expect(html).toMatch(/class="mi-button"/);
    expect(html).toMatch(/<dialog[^>]*class="mi-dialog"/);
    expect(html).toMatch(/aria-label="مسیر راهنما"|role="tablist"/);
    expect(html).toContain("پنل الف");
    expect(html).not.toMatch(/<dialog[^>]* open/);
  });
});
