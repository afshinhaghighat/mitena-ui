import { computed, Directive, inject, InjectionToken, input, booleanAttribute, type Provider, type Signal } from "@angular/core";
import { directionOf, getMessages, type Messages } from "@motifspan/core";

/** Localized strings for built-in labels (close, loading, breadcrumb …), as a signal. */
export const MS_MESSAGES = new InjectionToken<Signal<Messages>>("MS_MESSAGES", {
  providedIn: "root",
  factory: () => computed(() => getMessages("en")),
});

/** Reads the nearest Motifspan strings: from `provideMotifspan`, a `msThemeScope` with a locale, or English. */
export function injectMessages(): Signal<Messages> {
  return inject(MS_MESSAGES);
}

export interface MotifspanOptions {
  /** Locale for built-in strings, e.g. `de` or `fa`. Default `en`. */
  locale?: string;
  /** Overrides for individual strings. */
  messages?: Partial<Messages>;
}

/**
 * App-wide setup: `bootstrapApplication(App, { providers: [provideMotifspan({ locale: "de" })] })`.
 * English, German and Persian strings are built in.
 */
export function provideMotifspan(options: MotifspanOptions = {}): Provider[] {
  const messages = getMessages(options.locale ?? "en", options.messages);
  return [{ provide: MS_MESSAGES, useValue: computed(() => messages) }];
}

/**
 * Applies a theme, brand, direction or locale to an element and everything inside it:
 * `<section msThemeScope theme="dark" brand="pomegranate" locale="fa">`.
 * Dialogs opened inside inherit it, and components inside read its locale's strings.
 */
@Directive({
  selector: "[msThemeScope]",
  host: {
    "[class.ms-root]": "root()",
    "[attr.data-ms-theme]": "theme() ?? null",
    "[attr.data-ms-brand]": "brand() ?? null",
    "[attr.dir]": "direction()",
    "[attr.lang]": "locale() ?? null",
  },
  providers: [
    {
      provide: MS_MESSAGES,
      useFactory: () => {
        const scope = inject(MsThemeScope);
        const parent = inject(MS_MESSAGES, { skipSelf: true });
        return computed(() => {
          const locale = scope.locale();
          return locale ? getMessages(locale) : parent();
        });
      },
    },
  ],
})
export class MsThemeScope {
  readonly theme = input<"light" | "dark" | "auto">();
  readonly brand = input<string>();
  readonly dir = input<"ltr" | "rtl">();
  readonly locale = input<string>();
  /** Adds `ms-root` so the scope paints its own surface and text color. */
  readonly root = input(false, { transform: booleanAttribute });

  protected readonly direction = computed(() => {
    const locale = this.locale();
    return this.dir() ?? (locale ? directionOf(locale) : null);
  });
}
