import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, contentChildren, Directive, type ElementRef, inject, input, linkedSignal, model, TemplateRef, viewChild } from "@angular/core";
import { rovingIndex, type Direction } from "@motifspan/core";
import { nextId } from "./id.ts";
import { injectMessages } from "./provider.ts";

export interface TabItem {
  value: string;
  label: string;
  disabled?: boolean;
}

/** Panel content for one tab: `<ng-template msTabPanel="billing">…</ng-template>`. */
@Directive({ selector: "ng-template[msTabPanel]" })
export class MsTabPanel {
  readonly value = input.required<string>({ alias: "msTabPanel" });
  readonly template = inject<TemplateRef<unknown>>(TemplateRef);
}

/**
 * Tabs with the shared keyboard model: arrow keys (mirrored in RTL), Home and End,
 * disabled tabs skipped. Bind the selected tab with `[(value)]`.
 */
@Component({
  selector: "ms-tabs",
  imports: [NgTemplateOutlet],
  host: { class: "ms-tabs" },
  template: `
    <div #list role="tablist" [attr.aria-label]="label()" [attr.aria-orientation]="orientation() === 'vertical' ? 'vertical' : null" (keydown)="onKeydown($event)">
      @for (item of items(); track item.value) {
        <button type="button" role="tab" [id]="base + '-tab-' + item.value" [attr.aria-controls]="base + '-panel-' + item.value"
          [attr.aria-selected]="item.value === selected() ? 'true' : 'false'" [attr.tabindex]="item.value === selected() ? 0 : -1"
          [disabled]="item.disabled || null" (click)="select(item.value)">{{ item.label }}</button>
      }
    </div>
    @for (item of items(); track item.value) {
      <div role="tabpanel" [id]="base + '-panel-' + item.value" [attr.aria-labelledby]="base + '-tab-' + item.value" [hidden]="item.value !== selected()" tabindex="0">
        @if (panelFor(item.value); as panel) {
          <ng-container [ngTemplateOutlet]="panel.template" />
        }
      </div>
    }
  `,
})
export class MsTabs {
  readonly items = input.required<TabItem[]>();
  /** Accessible name for the tab list. */
  readonly label = input.required<string>();
  readonly orientation = input<"horizontal" | "vertical">("horizontal");
  /** The selected tab. Defaults to the first enabled one. */
  readonly value = model<string>();

  protected readonly base = nextId("ms-tabs");
  private readonly panels = contentChildren(MsTabPanel);
  private readonly list = viewChild.required<ElementRef<HTMLElement>>("list");
  protected readonly selected = linkedSignal(() => this.value() ?? this.items().find((i) => !i.disabled)?.value);
  private readonly panelMap = computed(() => new Map(this.panels().map((p) => [p.value(), p])));

  protected panelFor(value: string): MsTabPanel | undefined {
    return this.panelMap().get(value);
  }

  protected select(value: string) {
    this.selected.set(value);
    this.value.set(value);
  }

  protected onKeydown(event: KeyboardEvent) {
    const items = this.items();
    const list = this.list().nativeElement;
    const dir: Direction = getComputedStyle(list).direction === "rtl" ? "rtl" : "ltr";
    const current = items.findIndex((i) => i.value === this.selected());
    const next = rovingIndex({ key: event.key, current, count: items.length, orientation: this.orientation(), dir, isDisabled: (i) => Boolean(items[i]!.disabled) });
    if (next === null) return;
    event.preventDefault();
    this.select(items[next]!.value);
    list.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus();
  }
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

/** Where the current page sits. The last item is marked as the current page. */
@Component({
  selector: "ms-breadcrumb",
  host: { style: "display: contents" },
  template: `
    <nav class="ms-breadcrumb" [attr.aria-label]="messages().breadcrumb">
      <ol>
        @for (item of items(); track $index; let last = $last) {
          <li>
            @if (last || !item.href) {
              <span [attr.aria-current]="last ? 'page' : null">{{ item.label }}</span>
            } @else {
              <a [href]="item.href">{{ item.label }}</a>
            }
          </li>
        }
      </ol>
    </nav>
  `,
})
export class MsBreadcrumb {
  readonly items = input.required<BreadcrumbItem[]>();
  protected readonly messages = injectMessages();
}
