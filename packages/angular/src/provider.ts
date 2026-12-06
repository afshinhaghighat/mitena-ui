import { computed, Directive, inject, InjectionToken, input, booleanAttribute, type Provider, type Signal } from "@angular/core";
import { directionOf, getMessages, type Messages } from "@mitena-ui/core";

/** Localized strings for built-in labels (close, loading, breadcrumb …), as a signal. */
export const MI_MESSAGES = new InjectionToken<Signal<Messages>>("MI_MESSAGES", {
  providedIn: "root",
  factory: () => computed(() => getMessages("en")),
});

/** Reads the nearest Mitena strings: from `provideMitena`, a `miThemeScope` with a locale, or English. */
export function injectMessages(): Signal<Messages> {
  return inject(MI_MESSAGES);
}

export interface MitenaOptions {
  /** Locale for built-in strings, e.g. `de` or `fa`. Default `en`. */
  locale?: string;
  /** Overrides for individual strings. */
  messages?: Partial<Messages>;
}

/**
 * App-wide setup: `bootstrapApplication(App, { providers: [provideMitena({ locale: "de" })] })`.
 * English, German and Persian strings are built in.
 */
export function provideMitena(options: MitenaOptions = {}): Provider[] {
  const messages = getMessages(options.locale ?? "en", options.messages);
  return [{ provide: MI_MESSAGES, useValue: computed(() => messages) }];
}

/**
 * Applies a theme, brand, direction or locale to an element and everything inside it:
 * `<section miThemeScope theme="dark" brand="pomegranate" locale="fa">`.
 * Dialogs opened inside inherit it, and components inside read its locale's strings.
 */
@Directive({
  selector: "[miThemeScope]",
  host: {
    "[class.mi-root]": "root()",
    "[attr.data-mi-theme]": "theme() ?? null",
    "[attr.data-mi-brand]": "brand() ?? null",
    "[attr.dir]": "direction()",
    "[attr.lang]": "locale() ?? null",
  },
  providers: [
    {
      provide: MI_MESSAGES,
      useFactory: () => {
        const scope = inject(MiThemeScope);
        const parent = inject(MI_MESSAGES, { skipSelf: true });
        return computed(() => {
          const locale = scope.locale();
          return locale ? getMessages(locale) : parent();
        });
      },
    },
  ],
})
export class MiThemeScope {
  readonly theme = input<"light" | "dark" | "auto">();
  readonly brand = input<string>();
  readonly dir = input<"ltr" | "rtl">();
  readonly locale = input<string>();
  /** Adds `mi-root` so the scope paints its own surface and text color. */
  readonly root = input(false, { transform: booleanAttribute });

  protected readonly direction = computed(() => {
    const locale = this.locale();
    return this.dir() ?? (locale ? directionOf(locale) : null);
  });
}
