import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MiField, MiSelect } from "@mitena-ui/angular";

@Component({
  selector: "example-select",
  imports: [FormsModule, MiField, MiSelect],
  template: `
    <mi-field label="Country">
      <select miSelect [(ngModel)]="country">
        <option value="">Choose a country</option>
        @for (c of countries; track c.value) {
          <option [value]="c.value">{{ c.label }}</option>
        }
      </select>
    </mi-field>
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
