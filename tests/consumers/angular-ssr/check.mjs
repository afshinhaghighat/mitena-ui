// A clean install of the packed @motifspan/angular: the partial-compiled build
// links with the JIT compiler and renders on the server, with no workspace links.
import "@angular/compiler";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { Component, provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { provideServerRendering, renderApplication } from "@angular/platform-server";
import { MsButton, MsDialog, MsField, MsInput, MsTabPanel, MsTabs, MsThemeScope, provideMotifspan } from "@motifspan/angular";

class App {}
Component({
  selector: "app-root",
  imports: [MsButton, MsDialog, MsField, MsInput, MsTabs, MsTabPanel, MsThemeScope],
  template: `
    <main msThemeScope theme="dark" brand="pomegranate" root>
      <ms-field label="Email" error="Required"><input msInput type="email" /></ms-field>
      <ms-tabs label="Settings" [items]="[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]">
        <ng-template msTabPanel="a">Panel A</ng-template>
      </ms-tabs>
      <button msButton loading>Saving</button>
      <ms-dialog title="Invite">Body</ms-dialog>
    </main>
  `,
})(App);

const html = await renderApplication(
  (context) => bootstrapApplication(App, { providers: [provideZonelessChangeDetection(), provideServerRendering(), provideMotifspan({ locale: "de" })] }, context),
  { document: "<!doctype html><html><body><app-root></app-root></body></html>", url: "/" },
);
assert.match(html, /data-ms-theme="dark"/, "theme scope renders");
assert.match(html, /aria-invalid="true"/, "field wires the error to the control");
assert.match(html, /role="tablist"/, "tabs render");
assert.match(html, /Panel A/, "the selected panel renders");
assert.match(html, /aria-busy="true"/, "loading button is busy");
assert.match(html, /Wird geladen/, "German strings from provideMotifspan");
assert.match(html, /<dialog[^>]*class="ms-dialog"/, "dialog renders the native element");

const require = createRequire(import.meta.url);
assert.ok(existsSync(require.resolve("@motifspan/styles/motifspan.css")), "styles resolve next to the components");
console.log("angular-ssr: packed package links, renders on the server and localizes");
