import { Component, signal } from "@angular/core";
import { MiSwitch } from "@mitena-ui/angular";

@Component({
  selector: "example-switch",
  imports: [MiSwitch],
  template: `
    <div class="mi-stack" data-gap="3">
      <mi-switch label="Dark mode follows the system" [(checked)]="system" />
      <mi-switch label="Compact tables" description="Shows more rows on small screens." [(checked)]="compact" />
    </div>
  `,
})
export default class Example {
  system = signal(true);
  compact = signal(false);
}
