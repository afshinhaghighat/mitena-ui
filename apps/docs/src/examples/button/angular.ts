import { Component } from "@angular/core";
import { MiButton } from "@mitena-ui/angular";

@Component({
  selector: "example-button",
  imports: [MiButton],
  template: `
    <div class="mi-inline" data-gap="3">
      <button miButton>Save changes</button>
      <button miButton intent="secondary">Preview</button>
      <button miButton intent="ghost">Cancel</button>
      <button miButton intent="danger">Delete</button>
      <button miButton loading>Publishing</button>
      <button miButton size="sm" disabled>Disabled</button>
    </div>
  `,
})
export default class Example {}
