import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MsField, MsInput } from "@motifspan/angular";

@Component({
  selector: "example-field",
  imports: [FormsModule, MsField, MsInput],
  template: `
    <div class="ms-stack" style="max-width: 380px">
      <ms-field label="Display name" hint="Shown on your public profile" required>
        <input msInput [(ngModel)]="name" />
      </ms-field>
      <ms-field label="Website" error="Enter a full URL, starting with https://">
        <input msInput [(ngModel)]="site" />
      </ms-field>
      <ms-field label="Company" optional>
        <input msInput [(ngModel)]="company" />
      </ms-field>
    </div>
  `,
})
export default class Example {
  name = "Leila";
  site = "leila.example";
  company = "";
}
