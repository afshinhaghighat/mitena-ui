import { booleanAttribute, Component, computed, Directive, effect, type ElementRef, forwardRef, inject, input, model, viewChild, type Signal } from "@angular/core";
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from "@angular/forms";
import { nextId } from "./id.ts";
import { injectMessages } from "./provider.ts";

/** What a control inside a Field receives: id, description ids and state. */
export interface FieldContext {
  id: string;
  describedBy: string | null;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
}

/**
 * Label, hint and error wired to the control inside it with ids and ARIA attributes:
 *
 * ```html
 * <mi-field label="Email" hint="We never share it" [error]="emailError()">
 *   <input miInput type="email" [(ngModel)]="email" />
 * </mi-field>
 * ```
 */
@Component({
  selector: "mi-field",
  host: { class: "mi-field", "[attr.data-invalid]": "error() ? '' : null" },
  template: `
    <label [attr.for]="controlId()" data-part="label">
      {{ label() }}
      @if (required()) {<span data-part="required" aria-hidden="true">*</span>}
      @if (optional()) {<span data-part="optional">({{ messages().optional }})</span>}
    </label>
    @if (hint()) {<p [id]="controlId() + '-hint'" data-part="hint">{{ hint() }}</p>}
    <ng-content />
    @if (error()) {<p [id]="controlId() + '-error'" data-part="error">{{ error() }}</p>}
  `,
})
export class MiField {
  readonly label = input.required<string>();
  readonly hint = input<string>();
  /** Error message. Sets aria-invalid on the control and links the message. */
  readonly error = input<string | null>();
  readonly required = input(false, { transform: booleanAttribute });
  readonly optional = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly id = input<string>();

  protected readonly messages = injectMessages();
  private readonly auto = nextId("mi-field");
  protected readonly controlId = computed(() => this.id() ?? `${this.auto}-control`);

  /** The wiring a control inside picks up. */
  readonly context: Signal<FieldContext> = computed(() => {
    const id = this.controlId();
    const describedBy = [this.error() ? `${id}-error` : null, this.hint() ? `${id}-hint` : null].filter(Boolean).join(" ");
    return { id, describedBy: describedBy || null, invalid: Boolean(this.error()), required: this.required(), disabled: this.disabled() };
  });
}

/**
 * Wires a native control to the Field around it. Applied by `miInput`, `miTextarea`
 * and `miSelect`; add `miFieldControl` to your own control to join in.
 */
@Directive({
  selector: "[miFieldControl]",
  host: {
    "[attr.id]": "ownId() ?? field?.context()?.id ?? null",
    "[attr.aria-describedby]": "describedBy()",
    "[attr.aria-invalid]": "field?.context()?.invalid ? 'true' : null",
    "[attr.required]": "field?.context()?.required ? '' : null",
    "[attr.disabled]": "field?.context()?.disabled ? '' : null",
  },
})
export class MiFieldControl {
  readonly ownId = input<string | undefined>(undefined, { alias: "id" });
  readonly ownDescribedBy = input<string | undefined>(undefined, { alias: "aria-describedby" });
  protected readonly field = inject(MiField, { optional: true });
  protected readonly describedBy = computed(() => [this.field?.context().describedBy, this.ownDescribedBy()].filter(Boolean).join(" ") || null);
}

/** Text input: `<input miInput [(ngModel)]="name" />`. Works with forms and plain bindings. */
@Directive({ selector: "input[miInput]", host: { class: "mi-input" }, hostDirectives: [{ directive: MiFieldControl, inputs: ["id", "aria-describedby"] }] })
export class MiInput {}

/** Multi-line text: `<textarea miTextarea rows="4"></textarea>`. */
@Directive({ selector: "textarea[miTextarea]", host: { class: "mi-textarea" }, hostDirectives: [{ directive: MiFieldControl, inputs: ["id", "aria-describedby"] }] })
export class MiTextarea {}

/** Native select: `<select miSelect [(ngModel)]="country">…</select>`. */
@Directive({ selector: "select[miSelect]", host: { class: "mi-select" }, hostDirectives: [{ directive: MiFieldControl, inputs: ["id", "aria-describedby"] }] })
export class MiSelect {}

/** Shared behavior of Checkbox and Switch: `[(checked)]` plus forms support. */
@Directive()
abstract class ChoiceBase implements ControlValueAccessor {
  readonly label = input.required<string>();
  readonly description = input<string>();
  readonly name = input<string>();
  readonly checked = model(false);
  readonly disabled = model(false);

  private onChange: (value: boolean) => void = () => {};
  protected onTouched: () => void = () => {};

  protected toggle(event: Event) {
    const value = (event.target as HTMLInputElement).checked;
    this.checked.set(value);
    this.onChange(value);
  }
  writeValue(value: unknown): void {
    this.checked.set(Boolean(value));
  }
  registerOnChange(fn: (value: boolean) => void): void {
    this.onChange = fn;
  }
  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }
  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }
}

/** Checkbox with its label. Supports `[(checked)]`, `ngModel` and reactive forms; `indeterminate` shows the mixed state. */
@Component({
  selector: "mi-checkbox",
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MiCheckbox), multi: true }],
  template: `
    <label class="mi-choice">
      <input #box class="mi-checkbox" type="checkbox" [checked]="checked()" [disabled]="disabled()" [attr.name]="name() ?? null"
        [attr.aria-checked]="indeterminate() ? 'mixed' : null" (change)="toggle($event)" (blur)="onTouched()" />
      <span>{{ label() }}@if (description()) {<span data-part="description">{{ description() }}</span>}</span>
    </label>
  `,
  host: { style: "display: contents" },
})
export class MiCheckbox extends ChoiceBase {
  readonly indeterminate = input(false, { transform: booleanAttribute });
  private readonly box = viewChild<ElementRef<HTMLInputElement>>("box");
  constructor() {
    super();
    effect(() => {
      const box = this.box()?.nativeElement;
      if (box) box.indeterminate = this.indeterminate();
    });
  }
}

/** On/off switch for settings that apply immediately. Supports `[(checked)]`, `ngModel` and reactive forms. */
@Component({
  selector: "mi-switch",
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MiSwitch), multi: true }],
  template: `
    <label class="mi-choice" style="align-items: center">
      <input class="mi-switch" type="checkbox" role="switch" [checked]="checked()" [disabled]="disabled()" [attr.name]="name() ?? null"
        (change)="toggle($event)" (blur)="onTouched()" />
      <span>{{ label() }}@if (description()) {<span data-part="description">{{ description() }}</span>}</span>
    </label>
  `,
  host: { style: "display: contents" },
})
export class MiSwitch extends ChoiceBase {}

