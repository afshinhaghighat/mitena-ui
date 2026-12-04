import { Component } from "@angular/core";
import { MsBreadcrumb } from "@motifspan/angular";

@Component({
  selector: "example-breadcrumb",
  imports: [MsBreadcrumb],
  template: `
    <ms-breadcrumb [items]="items" />
  `,
})
export default class Example {
  items = [{ label: "Home", href: "#" }, { label: "Components", href: "#" }, { label: "Breadcrumb" }];
}
