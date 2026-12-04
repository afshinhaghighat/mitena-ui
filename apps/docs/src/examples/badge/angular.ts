import { Component } from "@angular/core";
import { MsBadge } from "@motifspan/angular";

@Component({
  selector: "example-badge",
  imports: [MsBadge],
  template: `
    <div class="ms-inline" data-gap="2">
      <ms-badge>Draft</ms-badge>
      <ms-badge tone="brand">New</ms-badge>
      <ms-badge tone="accent">Beta</ms-badge>
      <ms-badge tone="success" dot>Paid</ms-badge>
      <ms-badge tone="warning" dot>Pending</ms-badge>
      <ms-badge tone="danger" dot>Failed</ms-badge>
      <ms-badge tone="info">Info</ms-badge>
    </div>
  `,
})
export default class Example {}
