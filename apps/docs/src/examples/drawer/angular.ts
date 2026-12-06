import { Component } from "@angular/core";
import { MiButton, MiDrawer } from "@mitena-ui/angular";

@Component({
  selector: "example-drawer",
  imports: [MiButton, MiDrawer],
  template: `
    <button miButton intent="secondary" aria-haspopup="dialog" [attr.aria-expanded]="filters.open()" (click)="filters.show()">Open filters</button>
    <mi-drawer #filters title="Filters" side="end">
      <nav aria-label="Collections">
        <ul class="mi-nav-list">
          <li><a href="#" aria-current="page">All products</a></li>
          <li><a href="#">Cups</a></li>
          <li><a href="#">Bowls</a></li>
        </ul>
      </nav>
    </mi-drawer>
  `,
})
export default class Example {}
