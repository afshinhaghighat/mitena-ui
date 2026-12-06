import { Component } from "@angular/core";
import { MiBadge, MiButton, MiCard, MiCardFooter } from "@mitena-ui/angular";

@Component({
  selector: "example-card",
  imports: [MiBadge, MiButton, MiCard, MiCardFooter],
  template: `
    <mi-card title="Starter plan" style="max-width: 360px">
      <mi-badge miCardActions tone="brand">Popular</mi-badge>
      Everything a small team needs: 5 projects, shared themes and Figma sync.
      <div miCardFooter>
        <button miButton>Choose plan</button>
        <button miButton intent="ghost">Compare</button>
      </div>
    </mi-card>
  `,
})
export default class Example {}
