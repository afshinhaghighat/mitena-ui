import { Component, signal } from "@angular/core";
import { MsTabs, MsTabPanel } from "@motifspan/angular";

@Component({
  selector: "example-tabs",
  imports: [MsTabs, MsTabPanel],
  template: `
    <ms-tabs label="Account settings" [items]="items" [(value)]="tab">
      <ng-template msTabPanel="profile"><p>Name, avatar and public links.</p></ng-template>
      <ng-template msTabPanel="team"><p>Invite people and manage roles.</p></ng-template>
      <ng-template msTabPanel="billing"><p>Plan, invoices and payment method.</p></ng-template>
    </ms-tabs>
  `,
})
export default class Example {
  tab = signal("profile");
  items = [
    { value: "profile", label: "Profile" },
    { value: "team", label: "Team", disabled: true },
    { value: "billing", label: "Billing" },
  ];
}
