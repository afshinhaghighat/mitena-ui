import { afterNextRender, afterRenderEffect, booleanAttribute, Component, computed, contentChild, DestroyRef, Directive, type ElementRef, inject, input, model, output, viewChild } from "@angular/core";
import { dialogContract, resolveVariants, type DismissReason } from "@motifspan/core";
import { bindDialogDismiss, closeDialog, openDialog } from "@motifspan/dom";
import { MsIconButton } from "./button.ts";
import { nextId } from "./id.ts";
import { injectMessages } from "./provider.ts";

/** Footer actions for a Dialog or Drawer: `<div msDialogFooter>…</div>`. */
@Directive({ selector: "[msDialogFooter]", host: { style: "display: contents" } })
export class MsDialogFooter {}

const TEMPLATE = `
  <dialog #dialog class="ms-dialog" [attr.role]="role() === 'alertdialog' ? 'alertdialog' : null" aria-modal="true"
    [attr.aria-labelledby]="titleId" [attr.aria-describedby]="description() ? titleId + '-desc' : null"
    [attr.data-size]="variants().size" [attr.data-placement]="variants().placement">
    <div data-part="header">
      <div>
        <h2 [id]="titleId" data-part="title">{{ title() }}</h2>
        @if (description()) {<p [id]="titleId + '-desc'" data-part="description">{{ description() }}</p>}
      </div>
      @if (!hideCloseButton()) {
        <button msIconButton [label]="messages().close" size="sm" data-part="close" (click)="close('close-button')">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 5l10 10M15 5L5 15" /></svg>
        </button>
      }
    </div>
    <div data-part="body"><ng-content /></div>
    @if (footer()) {
      <div data-part="footer"><ng-content select="[msDialogFooter]" /></div>
    }
  </dialog>
`;

/**
 * Modal dialog on the native `<dialog>` element, using the same open, close and
 * dismiss behavior as every Motifspan adapter (`@motifspan/dom`). Focus moves
 * inside on open and returns to the trigger on close. It renders in place, so it
 * inherits the theme scope and direction of where it is used.
 *
 * ```html
 * <button msButton (click)="invite.show()" [attr.aria-expanded]="invite.open()">Invite</button>
 * <ms-dialog #invite title="Invite a teammate" [(open)]="inviting">…</ms-dialog>
 * ```
 */
@Component({
  selector: "ms-dialog",
  imports: [MsIconButton],
  host: { style: "display: contents" },
  template: TEMPLATE,
})
export class MsDialog {
  readonly title = input.required<string>();
  readonly description = input<string>();
  readonly size = input<(typeof dialogContract.variants.size)[number]>();
  readonly placement = input<(typeof dialogContract.variants.placement)[number]>();
  readonly closeOnEscape = input(true, { transform: booleanAttribute });
  readonly closeOnOutsideClick = input(true, { transform: booleanAttribute });
  readonly hideCloseButton = input(false, { transform: booleanAttribute });
  readonly role = input<"dialog" | "alertdialog">("dialog");
  /** Whether the dialog is open. Two-way: `[(open)]`. */
  readonly open = model(false);
  /** Why it closed: `escape`, `outside`, `close-button` or `programmatic`. */
  readonly dismissed = output<DismissReason>();

  protected readonly messages = injectMessages();
  protected readonly titleId = nextId("ms-dialog");
  protected readonly footer = contentChild(MsDialogFooter);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>("dialog");
  protected readonly variants = computed(() => resolveVariants(dialogContract, { size: this.size(), placement: this.resolvedPlacement() }));
  protected resolvedPlacement() {
    return this.placement();
  }

  constructor() {
    afterRenderEffect(() => {
      const el = this.dialog().nativeElement;
      if (this.open() && !el.open) openDialog(el);
      if (!this.open() && el.open) closeDialog(el);
    });
    afterNextRender(() => {
      const el = this.dialog().nativeElement;
      const unbind = bindDialogDismiss(el, {
        closeOnEscape: this.closeOnEscape(),
        closeOnOutsideClick: this.closeOnOutsideClick(),
        onDismiss: (reason) => this.close(reason),
      });
      const onNativeClose = () => {
        if (this.open()) this.close("programmatic");
      };
      el.addEventListener("close", onNativeClose);
      this.destroyRef.onDestroy(() => {
        unbind();
        el.removeEventListener("close", onNativeClose);
        if (el.open) el.close();
      });
    });
  }
  private readonly destroyRef = inject(DestroyRef);

  /** Opens the dialog. */
  show(): void {
    this.open.set(true);
  }

  /** Closes the dialog and reports why. */
  close(reason: DismissReason = "programmatic"): void {
    if (!this.open()) return;
    this.open.set(false);
    this.dismissed.emit(reason);
  }
}

/** A dialog that slides in from the inline start or end edge (mirrored in RTL). */
@Component({
  selector: "ms-drawer",
  imports: [MsIconButton],
  host: { style: "display: contents" },
  template: TEMPLATE,
})
export class MsDrawer extends MsDialog {
  readonly side = input<"start" | "end">("end");
  protected override resolvedPlacement() {
    return this.side();
  }
}
