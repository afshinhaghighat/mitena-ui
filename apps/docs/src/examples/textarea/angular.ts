import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MsField, MsTextarea } from "@motifspan/angular";

@Component({
  selector: "example-textarea",
  imports: [FormsModule, MsField, MsTextarea],
  template: `
    <ms-field label="Release notes" hint="Markdown is supported" optional>
      <textarea msTextarea rows="4" [(ngModel)]="notes"></textarea>
    </ms-field>
  `,
})
export default class Example {
  notes = "Adds the pomegranate brand and RTL-aware tabs.";
}
