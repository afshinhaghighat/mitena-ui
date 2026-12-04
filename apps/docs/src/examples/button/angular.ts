import { Component } from "@angular/core";
import { MsButton } from "@motifspan/angular";

@Component({
  selector: "example-button",
  imports: [MsButton],
  template: `
    <div class="ms-inline" data-gap="3">
      <button msButton>Save changes</button>
      <button msButton intent="secondary">Preview</button>
      <button msButton intent="ghost">Cancel</button>
      <button msButton intent="danger">Delete</button>
      <button msButton loading>Publishing</button>
      <button msButton size="sm" disabled>Disabled</button>
    </div>
  `,
})
export default class Example {}
