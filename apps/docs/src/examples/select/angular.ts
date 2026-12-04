import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MsField, MsSelect } from "@motifspan/angular";

@Component({
  selector: "example-select",
  imports: [FormsModule, MsField, MsSelect],
  template: `
    <ms-field label="Country">
      <select msSelect [(ngModel)]="country">
        <option value="">Choose a country</option>
        @for (c of countries; track c.value) {
          <option [value]="c.value">{{ c.label }}</option>
        }
      </select>
    </ms-field>
  `,
})
export default class Example {
  country = "";
  countries = [
    { value: "de", label: "Germany" },
    { value: "ir", label: "Iran" },
    { value: "pt", label: "Portugal" },
  ];
}
