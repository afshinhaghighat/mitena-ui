// A clean install of the packed @mitena-ui/angular: the partial-compiled build
// links with the JIT compiler and renders on the server, with no workspace links.
import "@angular/compiler";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { Component, provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideServerRendering, renderApplication } from "@angular/platform-server";
import { MiButton, MiDialog, MiField, MiInput, MiTabPanel, MiTabs, MiThemeScope, provideMitena } from "@mitena-ui/angular";

class App {}
Component({
  selector: "app-root",
  imports: [MiButton, MiDialog, MiField, MiInput, MiTabs, MiTabPanel, MiThemeScope],
  template: `
    <main miThemeScope theme="dark" brand="pomegranate" root>
      <mi-field label="Email" error="Required"><input miInput type="email" /></mi-field>
      <mi-tabs label="Settings" [items]="[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]">
        <ng-template miTabPanel="a">Panel A</ng-template>
      </mi-tabs>
      <button miButton loading>Saving</button>
      <mi-dialog title="Invite">Body</mi-dialog>
    </main>
  `,
})(App);

const html = await renderApplication(
  (context) => bootstrapApplication(App, { providers: [provideZonelessChangeDetection(), provideServerRendering(), provideMitena({ locale: "de" })] }, context),
  { document: "<!doctype html><html><body><app-root></app-root></body></html>", url: "/" },
);
assert.match(html, /data-mi-theme="dark"/, "theme scope renders");
assert.match(html, /aria-invalid="true"/, "field wires the error to the control");
assert.match(html, /role="tablist"/, "tabs render");
assert.match(html, /Panel A/, "the selected panel renders");
assert.match(html, /aria-busy="true"/, "loading button is busy");
assert.match(html, /Wird geladen/, "German strings from provideMitena");
assert.match(html, /<dialog[^>]*class="mi-dialog"/, "dialog renders the native element");

const require = createRequire(import.meta.url);
assert.ok(existsSync(require.resolve("@mitena-ui/styles/mitena.css")), "styles resolve next to the components");
console.log("angular-ssr: packed package links, renders on the server and localizes");
