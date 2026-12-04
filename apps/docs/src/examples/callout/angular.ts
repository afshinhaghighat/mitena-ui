import { Component } from "@angular/core";
import { MsCallout } from "@motifspan/angular";

@Component({
  selector: "example-callout",
  imports: [MsCallout],
  template: `
    <div class="ms-stack" data-gap="3">
      <ms-callout tone="info" title="Heads up">Theme overrides apply to every adapter at once.</ms-callout>
      <ms-callout tone="success" title="Published">Version 0.4.0 is live on npm.</ms-callout>
      <ms-callout tone="warning" title="Contrast">This pairing is below 4.5:1 for body text.</ms-callout>
      <ms-callout tone="danger" title="Build failed" live>Two tokens reference values that do not exist.</ms-callout>
    </div>
  `,
})
export default class Example {}
