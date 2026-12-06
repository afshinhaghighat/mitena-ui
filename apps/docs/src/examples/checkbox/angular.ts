import { Component, signal } from "@angular/core";
import { MiCheckbox } from "@mitena-ui/angular";

@Component({
  selector: "example-checkbox",
  imports: [MiCheckbox],
  template: `
    <div class="mi-stack" data-gap="3">
      <mi-checkbox label="Email me about new releases" [(checked)]="releases" />
      <mi-checkbox label="Share anonymous usage data" description="Helps us prioritise components." [(checked)]="usage" />
      <mi-checkbox label="Select all files" indeterminate />
    </div>
  `,
})
export default class Example {
  releases = signal(true);
  usage = signal(false);
}
