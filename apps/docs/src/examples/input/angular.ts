import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MsField, MsInput } from "@motifspan/angular";

@Component({
  selector: "example-input",
  imports: [FormsModule, MsField, MsInput],
  template: `
    <div class="ms-stack" style="max-width: 380px">
      <ms-field label="Email"><input msInput type="email" placeholder="name@example.com" [(ngModel)]="email" /></ms-field>
      <ms-field label="Password"><input msInput type="password" autocomplete="new-password" [(ngModel)]="password" /></ms-field>
      <p class="ms-text-muted">Signed up as {{ email || "nobody yet" }}</p>
    </div>
  `,
})
export default class Example {
  email = "";
  password = "";
}
