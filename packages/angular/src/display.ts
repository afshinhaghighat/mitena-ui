import { booleanAttribute, Component, computed, Directive, input, numberAttribute } from "@angular/core";
import { badgeContract, calloutContract, cardContract, resolveVariants } from "@motifspan/core";

/** Short status label: `<ms-badge tone="success" dot>Paid</ms-badge>`. */
@Component({
  selector: "ms-badge",
  host: { class: "ms-badge", "[attr.data-tone]": "variant()" },
  template: `@if (dot()) {<span data-part="dot" aria-hidden="true"></span>}<ng-content />`,
})
export class MsBadge {
  readonly tone = input<(typeof badgeContract.variants.tone)[number]>();
  readonly dot = input(false, { transform: booleanAttribute });
  protected readonly variant = computed(() => resolveVariants(badgeContract, { tone: this.tone() }).tone);
}

/** Footer actions for a Card: `<div msCardFooter>…</div>`. */
@Directive({ selector: "[msCardFooter]", host: { "data-part": "footer" } })
export class MsCardFooter {}

/**
 * Surface for grouped content. Give it a `title`, project header actions with
 * `[msCardActions]` and a footer with `[msCardFooter]`; the rest is the body.
 */
@Component({
  selector: "ms-card",
  host: { class: "ms-card", "[attr.data-variant]": "variants().variant", "[attr.data-padding]": "variants().padding" },
  template: `
    @if (title()) {
      <div data-part="header">
        @switch (headingLevel()) {
          @case (2) { <h2 data-part="title">{{ title() }}</h2> }
          @case (4) { <h4 data-part="title">{{ title() }}</h4> }
          @default { <h3 data-part="title">{{ title() }}</h3> }
        }
        <ng-content select="[msCardActions]" />
      </div>
    }
    <div data-part="body"><ng-content /></div>
    <ng-content select="[msCardFooter]" />
  `,
})
export class MsCard {
  readonly variant = input<(typeof cardContract.variants.variant)[number]>();
  readonly padding = input<(typeof cardContract.variants.padding)[number]>();
  readonly title = input<string>();
  readonly headingLevel = input<2 | 3 | 4, unknown>(3, { transform: numberAttribute as (v: unknown) => 2 | 3 | 4 });
  protected readonly variants = computed(() => resolveVariants(cardContract, { variant: this.variant(), padding: this.padding() }));
}

/** Inline message for information, success, warnings and errors. `live` announces it. */
@Component({
  selector: "ms-callout",
  host: { class: "ms-callout", "[attr.data-tone]": "variant()", "[attr.role]": "role()" },
  template: `
    <ng-content select="[msIcon]" />
    <div data-part="body">
      @if (title()) {<p data-part="title">{{ title() }}</p>}
      <ng-content />
    </div>
  `,
})
export class MsCallout {
  readonly tone = input<(typeof calloutContract.variants.tone)[number]>();
  readonly title = input<string>();
  readonly live = input(false, { transform: booleanAttribute });
  protected readonly variant = computed(() => resolveVariants(calloutContract, { tone: this.tone() }).tone);
  protected readonly role = computed(() => (this.live() ? (this.variant() === "danger" ? "alert" : "status") : null));
}
