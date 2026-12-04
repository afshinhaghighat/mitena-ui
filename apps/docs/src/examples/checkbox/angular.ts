import { Component, signal } from "@angular/core";
import { MsCheckbox } from "@motifspan/angular";

@Component({
  selector: "example-checkbox",
  imports: [MsCheckbox],
  template: `
    <div class="ms-stack" data-gap="3">
      <ms-checkbox label="Email me about new releases" [(checked)]="releases" />
      <ms-checkbox label="Share anonymous usage data" description="Helps us prioritise components." [(checked)]="usage" />
      <ms-checkbox label="Select all files" indeterminate />
    </div>
  `,
})
export default class Example {
  releases = signal(true);
  usage = signal(false);
}
