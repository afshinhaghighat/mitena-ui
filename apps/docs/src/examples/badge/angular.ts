import { Component } from "@angular/core";
import { MiBadge } from "@mitena-ui/angular";

@Component({
  selector: "example-badge",
  imports: [MiBadge],
  template: `
    <div class="mi-inline" data-gap="2">
      <mi-badge>Draft</mi-badge>
      <mi-badge tone="brand">New</mi-badge>
      <mi-badge tone="accent">Beta</mi-badge>
      <mi-badge tone="success" dot>Paid</mi-badge>
      <mi-badge tone="warning" dot>Pending</mi-badge>
      <mi-badge tone="danger" dot>Failed</mi-badge>
      <mi-badge tone="info">Info</mi-badge>
    </div>
  `,
})
export default class Example {}
