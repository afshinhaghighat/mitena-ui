import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MiField, MiTextarea } from "@mitena-ui/angular";

@Component({
  selector: "example-textarea",
  imports: [FormsModule, MiField, MiTextarea],
  template: `
    <mi-field label="Release notes" hint="Markdown is supported" optional>
      <textarea miTextarea rows="4" [(ngModel)]="notes"></textarea>
    </mi-field>
  `,
})
export default class Example {
  notes = "Adds the pomegranate brand and RTL-aware tabs.";
}
