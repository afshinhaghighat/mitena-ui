import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MsButton, MsDialog, MsDialogFooter, MsField, MsInput } from "@motifspan/angular";

@Component({
  selector: "example-dialog",
  imports: [FormsModule, MsButton, MsDialog, MsDialogFooter, MsField, MsInput],
  template: `
    <button msButton aria-haspopup="dialog" [attr.aria-expanded]="invite.open()" (click)="invite.show()">Invite teammate</button>
    <ms-dialog #invite title="Invite a teammate" description="They will get an email with a link to join.">
      <form id="invite-form-ng" (submit)="$event.preventDefault(); invite.close()">
        <ms-field label="Email" hint="Use their work address">
          <input msInput type="email" name="email" required [(ngModel)]="email" />
        </ms-field>
      </form>
      <div msDialogFooter>
        <button msButton type="submit" form="invite-form-ng">Send invite</button>
      </div>
    </ms-dialog>
  `,
})
export default class Example {
  email = "";
}
