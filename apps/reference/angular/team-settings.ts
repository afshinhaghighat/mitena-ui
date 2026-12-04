import { Component, computed, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MsBadge, MsBreadcrumb, MsButton, MsCallout, MsCard, MsCheckbox, MsDialog, MsDialogFooter, MsField, MsInput, MsSelect, MsSwitch, MsTabPanel, MsTabs, MsTextarea, MsThemeScope } from "@motifspan/angular";

interface Member {
  name: string;
  email: string;
  role: string;
  status: "Active" | "Invited";
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: "ms-reference-app",
  imports: [FormsModule, MsBadge, MsBreadcrumb, MsButton, MsCallout, MsCard, MsCheckbox, MsDialog, MsDialogFooter, MsField, MsInput, MsSelect, MsSwitch, MsTabPanel, MsTabs, MsTextarea, MsThemeScope],
  template: `
    <div msThemeScope [theme]="dark() ? 'dark' : 'light'" brand="motif" root class="ref-shell">
      <header class="ref-top">
        <a class="ref-brand" href="#"><span class="ref-mark" aria-hidden="true">K</span>Kite <span class="ref-framework">Angular</span></a>
        <ms-switch label="Dark theme" [(checked)]="dark" />
      </header>

      <main class="ref-main">
        <ms-breadcrumb [items]="crumbs" />
        <div class="ref-intro">
          <h1 class="ms-heading" data-level="2">Team settings</h1>
          <p class="ms-text-muted">Manage how your studio appears, what it hears about and who can get in.</p>
        </div>

        <ms-card>
          <ms-tabs label="Team settings sections" [items]="tabs" [(value)]="tab">
            <ng-template msTabPanel="profile">
              <form class="ref-form" novalidate (submit)="save($event)">
                @if (saved()) {
                  <ms-callout tone="success" title="Saved" live>Your team profile is up to date.</ms-callout>
                }
                <ms-field label="Team name" required>
                  <input msInput name="name" autocomplete="organization" [(ngModel)]="name" />
                </ms-field>
                <ms-field label="Contact email" hint="Invoices and security notices go here" [error]="emailError()" required>
                  <input msInput name="email" type="email" autocomplete="email" [ngModel]="email()" (ngModelChange)="email.set($event)" />
                </ms-field>
                <ms-field label="Time zone">
                  <select msSelect name="timezone" [(ngModel)]="timezone">
                    <option value="Europe/Berlin">Berlin (CET)</option>
                    <option value="Asia/Tehran">Tehran (IRST)</option>
                    <option value="America/New_York">New York (ET)</option>
                  </select>
                </ms-field>
                <ms-field label="About" optional>
                  <textarea msTextarea name="bio" rows="3" [(ngModel)]="bio"></textarea>
                </ms-field>
                <div class="ms-inline"><button msButton type="submit">Save changes</button></div>
              </form>
            </ng-template>
            <ng-template msTabPanel="notifications">
              <div class="ref-panel">
                <ms-switch label="Weekly digest" description="A Monday summary of what changed." [(checked)]="digest" />
                <ms-switch label="Mentions" description="Email me when someone @mentions me." [(checked)]="mentions" />
                <ms-checkbox label="Product news" description="A few emails a year about new features." [(checked)]="product" />
              </div>
            </ng-template>
            <ng-template msTabPanel="billing"><p>Billing is managed by the workspace owner.</p></ng-template>
            <ng-template msTabPanel="members">
              <div class="ref-panel">
                <div class="ref-row">
                  <p class="ms-text-muted" style="margin: 0">{{ members().length }} people can open this workspace.</p>
                  <button msButton aria-haspopup="dialog" [attr.aria-expanded]="inviteDialog.open()" (click)="inviteDialog.show()">Invite member</button>
                  <ms-dialog #inviteDialog title="Invite a member" description="They get an email with a link to join Kite." [(open)]="inviting">
                    <form id="invite-form" (submit)="invite($event)">
                      <ms-field label="Email address" hint="Use their work address">
                        <input msInput name="invite" type="email" required [(ngModel)]="inviteEmail" />
                      </ms-field>
                    </form>
                    <div msDialogFooter>
                      <button msButton intent="ghost" (click)="inviteDialog.close()">Cancel</button>
                      <button msButton type="submit" form="invite-form">Send invite</button>
                    </div>
                  </ms-dialog>
                </div>
                <ul class="ms-list" aria-label="Members">
                  @for (m of members(); track m.email) {
                    <li>
                      <span class="ms-avatar" data-size="sm" aria-hidden="true">{{ m.name.slice(0, 1).toUpperCase() }}</span>
                      <span class="ref-member"><strong>{{ m.name }}</strong><small>{{ m.email }} · {{ m.role }}</small></span>
                      <ms-badge [tone]="m.status === 'Invited' ? 'warning' : 'success'" dot>{{ m.status }}</ms-badge>
                    </li>
                  }
                </ul>
              </div>
            </ng-template>
          </ms-tabs>
        </ms-card>
        <p class="ref-foot">Built with <code>&#64;motifspan/angular</code>. The <a href="../vue/">Vue version</a> is the same screen. · <a href="https://afshin.dev">Afshin Haghighatnia</a></p>
      </main>
    </div>
  `,
})
export class TeamSettings {
  readonly dark = signal(false);
  readonly tab = signal("profile");
  readonly tabs = [
    { value: "profile", label: "Profile" },
    { value: "notifications", label: "Notifications" },
    { value: "billing", label: "Billing", disabled: true },
    { value: "members", label: "Members" },
  ];
  readonly crumbs = [{ label: "Workspace", href: "#" }, { label: "Settings", href: "#" }, { label: "Team settings" }];

  name = "Kite Studio";
  readonly email = signal("hello@kite.studio");
  timezone = "Europe/Berlin";
  bio = "A small product studio in Berlin and Tehran.";
  readonly submitted = signal(false);
  readonly saved = signal(false);
  readonly emailError = computed(() => (this.submitted() && !EMAIL.test(this.email()) ? "Enter an email address like name@example.com" : null));

  readonly digest = signal(true);
  readonly mentions = signal(true);
  readonly product = signal(false);

  readonly members = signal<Member[]>([
    { name: "Leila Ahmadi", email: "leila@kite.studio", role: "Owner", status: "Active" },
    { name: "Jonas Weber", email: "jonas@kite.studio", role: "Designer", status: "Active" },
  ]);
  readonly inviting = signal(false);
  inviteEmail = "";

  save(event: Event) {
    event.preventDefault();
    this.submitted.set(true);
    this.saved.set(!this.emailError());
  }

  invite(event: Event) {
    event.preventDefault();
    const email = this.inviteEmail.trim();
    if (!email) return;
    this.members.update((list) => [...list, { name: email.split("@")[0]!, email, role: "Member", status: "Invited" }]);
    this.inviteEmail = "";
    this.inviting.set(false);
  }
}
