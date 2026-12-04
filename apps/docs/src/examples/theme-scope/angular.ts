import { Component } from "@angular/core";
import { MsButton, MsCard, MsThemeScope } from "@motifspan/angular";

@Component({
  selector: "example-theme-scope",
  imports: [MsButton, MsCard, MsThemeScope],
  template: `
    <div class="ms-inline" data-gap="4">
      <div msThemeScope theme="light" brand="motif"><ms-card padding="md"><button msButton>Motif, light</button></ms-card></div>
      <div msThemeScope theme="dark" brand="pomegranate" locale="fa"><ms-card padding="md"><button msButton>انار، تیره</button></ms-card></div>
    </div>
  `,
})
export default class Example {}
