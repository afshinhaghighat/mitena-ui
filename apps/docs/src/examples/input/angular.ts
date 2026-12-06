import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MiField, MiInput } from "@mitena-ui/angular";

@Component({
  selector: "example-input",
  imports: [FormsModule, MiField, MiInput],
  template: `
    <div class="mi-stack" style="max-width: 380px">
      <mi-field label="Email"><input miInput type="email" placeholder="name@example.com" [(ngModel)]="email" /></mi-field>
      <mi-field label="Password"><input miInput type="password" autocomplete="new-password" [(ngModel)]="password" /></mi-field>
      <p class="mi-text-muted">Signed up as {{ email || "nobody yet" }}</p>
    </div>
  `,
})
export default class Example {
  email = "";
  password = "";
}
