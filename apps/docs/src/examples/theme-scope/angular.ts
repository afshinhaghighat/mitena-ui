import { Component } from "@angular/core";
import { MiButton, MiCard, MiThemeScope } from "@mitena-ui/angular";

@Component({
  selector: "example-theme-scope",
  imports: [MiButton, MiCard, MiThemeScope],
  template: `
    <div class="mi-inline" data-gap="4">
      <div miThemeScope theme="light" brand="mitena"><mi-card padding="md"><button miButton>Mitena, light</button></mi-card></div>
      <div miThemeScope theme="dark" brand="pomegranate" locale="fa"><mi-card padding="md"><button miButton>انار، تیره</button></mi-card></div>
    </div>
  `,
})
export default class Example {}
