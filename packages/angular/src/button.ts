import { afterNextRender, booleanAttribute, Component, computed, DestroyRef, Directive, ElementRef, inject, input } from "@angular/core";
import { buttonContract, iconButtonContract, resolveVariants } from "@motifspan/core";
import { injectMessages } from "./provider.ts";

export type ButtonIntent = (typeof buttonContract.variants.intent)[number];
export type ButtonSize = (typeof buttonContract.variants.size)[number];

/** Marks an icon inside a button or callout: `<svg msIcon>`. It is hidden from assistive tech. */
@Directive({ selector: "[msIcon]", host: { "data-part": "icon", "aria-hidden": "true" } })
export class MsIcon {}

/**
 * Triggers an action: `<button msButton intent="secondary">Preview</button>`.
 * `loading` shows a spinner, sets aria-busy and swallows clicks while keeping focus.
 */
@Component({
  selector: "button[msButton]",
  host: {
    class: "ms-button",
    "[attr.type]": "type()",
    "[attr.data-intent]": "variants().intent",
    "[attr.data-size]": "variants().size",
    "[attr.data-loading]": "loading() ? '' : null",
    "[attr.data-full-width]": "fullWidth() ? '' : null",
    "[attr.aria-busy]": "loading() ? 'true' : null",
    "[attr.aria-disabled]": "loading() ? 'true' : null",
  },
  template: `
    @if (loading()) {
      <span class="ms-spinner" data-part="spinner" aria-hidden="true"></span>
    } @else {
      <ng-content select="[msIconStart]" />
    }
    <span data-part="label"><ng-content /></span>
    @if (loading()) {
      <span class="ms-visually-hidden">{{ loadingLabel() ?? messages().loading }}</span>
    } @else {
      <ng-content select="[msIconEnd]" />
    }
  `,
})
export class MsButton {
  readonly intent = input<ButtonIntent>();
  readonly size = input<ButtonSize>();
  readonly type = input<"button" | "submit" | "reset">("button");
  readonly loading = input(false, { transform: booleanAttribute });
  readonly loadingLabel = input<string>();
  readonly fullWidth = input(false, { transform: booleanAttribute });

  protected readonly messages = injectMessages();
  protected readonly variants = computed(() => resolveVariants(buttonContract, { intent: this.intent(), size: this.size() }));

  constructor() {
    const el = inject<ElementRef<HTMLButtonElement>>(ElementRef).nativeElement;
    // A capture listener on the target runs before the app's (click) handlers.
    const swallow = (event: MouseEvent) => {
      if (!this.loading()) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    };
    afterNextRender(() => el.addEventListener("click", swallow, { capture: true }));
    inject(DestroyRef).onDestroy(() => el.removeEventListener("click", swallow, { capture: true }));
  }
}

/** Icon-only button. `label` is required because there is no visible text. */
@Component({
  selector: "button[msIconButton]",
  host: {
    class: "ms-icon-button",
    "[attr.type]": "type()",
    "[attr.aria-label]": "label()",
    "[attr.title]": "label()",
    "[attr.data-intent]": "variants().intent",
    "[attr.data-size]": "variants().size",
  },
  template: `<span data-part="icon" aria-hidden="true" style="display: contents"><ng-content /></span>`,
})
export class MsIconButton {
  readonly label = input.required<string>();
  readonly intent = input<(typeof iconButtonContract.variants.intent)[number]>();
  readonly size = input<(typeof iconButtonContract.variants.size)[number]>();
  readonly type = input<"button" | "submit" | "reset">("button");

  protected readonly variants = computed(() => resolveVariants(iconButtonContract, { intent: this.intent(), size: this.size() }));
}
