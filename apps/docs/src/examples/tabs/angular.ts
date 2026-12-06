import { Component, signal } from "@angular/core";
import { MiTabs, MiTabPanel } from "@mitena-ui/angular";

@Component({
  selector: "example-tabs",
  imports: [MiTabs, MiTabPanel],
  template: `
    <mi-tabs label="Account settings" [items]="items" [(value)]="tab">
      <ng-template miTabPanel="profile"><p>Name, avatar and public links.</p></ng-template>
      <ng-template miTabPanel="team"><p>Invite people and manage roles.</p></ng-template>
      <ng-template miTabPanel="billing"><p>Plan, invoices and payment method.</p></ng-template>
    </mi-tabs>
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
