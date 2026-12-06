import { Component } from "@angular/core";
import { MiCallout } from "@mitena-ui/angular";

@Component({
  selector: "example-callout",
  imports: [MiCallout],
  template: `
    <div class="mi-stack" data-gap="3">
      <mi-callout tone="info" title="Heads up">Theme overrides apply to every adapter at once.</mi-callout>
      <mi-callout tone="success" title="Published">Version 0.4.0 is live on npm.</mi-callout>
      <mi-callout tone="warning" title="Contrast">This pairing is below 4.5:1 for body text.</mi-callout>
      <mi-callout tone="danger" title="Build failed" live>Two tokens reference values that do not exist.</mi-callout>
    </div>
  `,
})
export default class Example {}
