import { Component } from "@angular/core";
import { MiBreadcrumb } from "@mitena/angular";

@Component({
  selector: "example-breadcrumb",
  imports: [MiBreadcrumb],
  template: `
    <mi-breadcrumb [items]="items" />
  `,
})
export default class Example {
  items = [{ label: "Home", href: "#" }, { label: "Components", href: "#" }, { label: "Breadcrumb" }];
}
