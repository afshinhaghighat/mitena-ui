import { Component } from "@angular/core";
import { MsButton, MsDrawer } from "@motifspan/angular";

@Component({
  selector: "example-drawer",
  imports: [MsButton, MsDrawer],
  template: `
    <button msButton intent="secondary" aria-haspopup="dialog" [attr.aria-expanded]="filters.open()" (click)="filters.show()">Open filters</button>
    <ms-drawer #filters title="Filters" side="end">
      <nav aria-label="Collections">
        <ul class="ms-nav-list">
          <li><a href="#" aria-current="page">All products</a></li>
          <li><a href="#">Cups</a></li>
          <li><a href="#">Bowls</a></li>
        </ul>
      </nav>
    </ms-drawer>
  `,
})
export default class Example {}
