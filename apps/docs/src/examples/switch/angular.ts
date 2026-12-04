import { Component, signal } from "@angular/core";
import { MsSwitch } from "@motifspan/angular";

@Component({
  selector: "example-switch",
  imports: [MsSwitch],
  template: `
    <div class="ms-stack" data-gap="3">
      <ms-switch label="Dark mode follows the system" [(checked)]="system" />
      <ms-switch label="Compact tables" description="Shows more rows on small screens." [(checked)]="compact" />
    </div>
  `,
})
export default class Example {
  system = signal(true);
  compact = signal(false);
}
