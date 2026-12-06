import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MiButton, MiDialog, MiDialogFooter, MiField, MiInput } from "@mitena-ui/angular";

@Component({
  selector: "example-dialog",
  imports: [FormsModule, MiButton, MiDialog, MiDialogFooter, MiField, MiInput],
  template: `
    <button miButton aria-haspopup="dialog" [attr.aria-expanded]="invite.open()" (click)="invite.show()">Invite teammate</button>
    <mi-dialog #invite title="Invite a teammate" description="They will get an email with a link to join.">
      <form id="invite-form-ng" (submit)="$event.preventDefault(); invite.close()">
        <mi-field label="Email" hint="Use their work address">
          <input miInput type="email" name="email" required [(ngModel)]="email" />
        </mi-field>
      </form>
      <div miDialogFooter>
        <button miButton type="submit" form="invite-form-ng">Send invite</button>
      </div>
    </mi-dialog>
  `,
})
export default class Example {
  email = "";
}
