import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MiField, MiInput } from "@mitena-ui/angular";

@Component({
  selector: "example-field",
  imports: [FormsModule, MiField, MiInput],
  template: `
    <div class="mi-stack" style="max-width: 380px">
      <mi-field label="Display name" hint="Shown on your public profile" required>
        <input miInput [(ngModel)]="name" />
      </mi-field>
      <mi-field label="Website" error="Enter a full URL, starting with https://">
        <input miInput [(ngModel)]="site" />
      </mi-field>
      <mi-field label="Company" optional>
        <input miInput [(ngModel)]="company" />
      </mi-field>
    </div>
  `,
})
export default class Example {
  name = "Leila";
  site = "leila.example";
  company = "";
}
