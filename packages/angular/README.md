# @motifspan/angular

Angular components for [Motifspan UI](https://github.com/afshinhaghighat/motifspan-ui). They are standalone and signal-based, they render the same markup and read the same variant contracts as the React, Vue, Astro and Alpine adapters, and their dialog and keyboard behavior comes from the same shared code.

```sh
npm install @motifspan/angular @motifspan/styles
```

Load the stylesheet once, for example in `styles.css`:

```css
@import "@motifspan/styles";
```

```ts
import { Component, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MsButton, MsDialog, MsDialogFooter, MsField, MsInput, MsThemeScope } from "@motifspan/angular";

@Component({
  selector: "app-invite",
  imports: [FormsModule, MsButton, MsDialog, MsDialogFooter, MsField, MsInput, MsThemeScope],
  template: `
    <section msThemeScope theme="light" root>
      <button msButton (click)="invite.show()" [attr.aria-expanded]="invite.open()">Invite</button>

      <ms-dialog #invite title="Invite a teammate" description="They get an email with a sign-in link." [(open)]="inviting">
        <ms-field label="Email" required>
          <input msInput type="email" name="email" [(ngModel)]="email" />
        </ms-field>
        <div msDialogFooter>
          <button msButton intent="ghost" (click)="invite.close()">Cancel</button>
          <button msButton (click)="send()">Send invite</button>
        </div>
      </ms-dialog>
    </section>
  `,
})
export class Invite {
  inviting = signal(false);
  email = "";
  send() {
    this.inviting.set(false);
  }
}
```

## Components

This first release covers the forms, navigation and overlays slice. The rest of the catalog still works in Angular templates as plain HTML with the `ms-*` classes from `@motifspan/styles`.

| Area | Selectors | Classes |
|---|---|---|
| Actions | `button[msButton]`, `button[msIconButton]`, `[msIcon]` | `MsButton`, `MsIconButton`, `MsIcon` |
| Forms | `ms-field`, `input[msInput]`, `textarea[msTextarea]`, `select[msSelect]`, `ms-checkbox`, `ms-switch`, `[msFieldControl]` | `MsField`, `MsInput`, `MsTextarea`, `MsSelect`, `MsCheckbox`, `MsSwitch`, `MsFieldControl` |
| Navigation | `ms-tabs` + `ng-template[msTabPanel]`, `ms-breadcrumb` | `MsTabs`, `MsTabPanel`, `MsBreadcrumb` |
| Overlays | `ms-dialog`, `ms-drawer`, `[msDialogFooter]` | `MsDialog`, `MsDrawer`, `MsDialogFooter` |
| Display | `ms-badge`, `ms-card` + `[msCardFooter]`, `ms-callout` | `MsBadge`, `MsCard`, `MsCardFooter`, `MsCallout` |
| Context | `[msThemeScope]`, `provideMotifspan()`, `injectMessages()` | `MsThemeScope` |

Classes carry an `Ms` prefix so they never clash with Angular's own exports such as `Input`.

## Behavior notes

- **Native elements stay native.** `msButton`, `msInput`, `msTextarea` and `msSelect` are attribute selectors on real elements, so `ngModel`, reactive forms, `disabled` and your own attributes work as usual. `MsCheckbox` and `MsSwitch` support `[(checked)]` and implement `ControlValueAccessor` for `ngModel` and `formControl`.
- **MsField** links its label, hint and error to the control inside it (`for`, `aria-describedby`, `aria-invalid`, `required`). Add `msFieldControl` to your own control to get the same wiring.
- **MsDialog** uses the native `<dialog>` through `@motifspan/dom`. Focus moves inside on open and back to the trigger on close. Escape and backdrop clicks close it unless you set `[closeOnEscape]="false"` or `[closeOnOutsideClick]="false"`. Bind `[(open)]`, call `show()` and `close()` on a template ref, and listen to `(dismissed)` for the reason (`escape`, `outside`, `close-button`, `programmatic`). It renders in place, so it inherits the surrounding `msThemeScope` palette and `dir`.
- **MsDrawer** is a dialog pinned to the `start` or `end` edge, which flips in right-to-left layouts.
- **MsTabs** follows the ARIA tabs pattern: arrow keys move between tabs (mirrored in RTL), Home and End jump, disabled tabs are skipped. Bind the selected tab with `[(value)]`.
- **Loading buttons** keep focus, set `aria-busy` and swallow clicks before your `(click)` handler runs.
- **Zoneless and SSR.** Components use signals throughout, so they work with `provideZonelessChangeDetection()` or zone.js, and they render with `@angular/platform-server`.

## Localization

English, German and Persian strings are built in. Set the locale app-wide or per subtree:

```ts
bootstrapApplication(App, { providers: [provideMotifspan({ locale: "de" })] });
```

```html
<section msThemeScope theme="dark" brand="pomegranate" locale="fa">
  <ms-breadcrumb [items]="[{ label: 'خانه', href: '/' }, { label: 'تنظیمات' }]" />
</section>
```

## How it is built

The package is compiled with `ngc` in partial mode, the same format Angular libraries publish, so the Angular CLI links it at build time and your app stays fully ahead-of-time compiled. Without the CLI (for example in a plain Vite app), import `@angular/compiler` before anything else and Angular links it in the browser.

## Docs

- [Angular guide](https://afshinhaghighat.github.io/motifspan-ui/guides/angular/)
- [Reference screen](https://afshinhaghighat.github.io/motifspan-ui/apps/reference/angular/), the same screen as the [Vue one](https://afshinhaghighat.github.io/motifspan-ui/apps/reference/vue/)
- [Component docs](https://afshinhaghighat.github.io/motifspan-ui/components/) (pick Angular in the framework switch)

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
