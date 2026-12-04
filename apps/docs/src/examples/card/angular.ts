import { Component } from "@angular/core";
import { MsBadge, MsButton, MsCard, MsCardFooter } from "@motifspan/angular";

@Component({
  selector: "example-card",
  imports: [MsBadge, MsButton, MsCard, MsCardFooter],
  template: `
    <ms-card title="Starter plan" style="max-width: 360px">
      <ms-badge msCardActions tone="brand">Popular</ms-badge>
      Everything a small team needs: 5 projects, shared themes and Figma sync.
      <div msCardFooter>
        <button msButton>Choose plan</button>
        <button msButton intent="ghost">Compare</button>
      </div>
    </ms-card>
  `,
})
export default class Example {}
