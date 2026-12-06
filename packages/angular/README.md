# @mitena-ui/angular

Angular components for [Mitena UI](https://github.com/afshinhaghighat/mitena-ui). They are standalone and signal-based, they render the same markup and read the same variant contracts as the React, Vue, Astro and Alpine adapters, and their dialog and keyboard behavior comes from the same shared code.

```sh
npm install @mitena-ui/angular @mitena-ui/styles
```

Load the stylesheet once, for example in `styles.css`:

```css
@import "@mitena-ui/styles";
```

```ts
import { Component, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { MiButton, MiDialog, MiDialogFooter, MiField, MiInput, MiThemeScope } from "@mitena-ui/angular";

@Component({
  selector: "app-invite",
  imports: [FormsModule, MiButton, MiDialog, MiDialogFooter, MiField, MiInput, MiThemeScope],
  template: `
    <section miThemeScope theme="light" root>
      <button miButton (click)="invite.show()" [attr.aria-expanded]="invite.open()">Invite</button>

      <mi-dialog #invite title="Invite a teammate" description="They get an email with a sign-in link." [(open)]="inviting">
        <mi-field label="Email" required>
          <input miInput type="email" name="email" [(ngModel)]="email" />
        </mi-field>
        <div miDialogFooter>
          <button miButton intent="ghost" (click)="invite.close()">Cancel</button>
          <button miButton (click)="send()">Send invite</button>
        </div>
      </mi-dialog>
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

This first release covers the forms, navigation and overlays slice. The rest of the catalog still works in Angular templates as plain HTML with the `mi-*` classes from `@mitena-ui/styles`.

| Area | Selectors | Classes |
|---|---|---|
| Actions | `button[miButton]`, `button[miIconButton]`, `[miIcon]` | `MiButton`, `MiIconButton`, `MiIcon` |
| Forms | `mi-field`, `input[miInput]`, `textarea[miTextarea]`, `select[miSelect]`, `mi-checkbox`, `mi-switch`, `[miFieldControl]` | `MiField`, `MiInput`, `MiTextarea`, `MiSelect`, `MiCheckbox`, `MiSwitch`, `MiFieldControl` |
| Navigation | `mi-tabs` + `ng-template[miTabPanel]`, `mi-breadcrumb` | `MiTabs`, `MiTabPanel`, `MiBreadcrumb` |
| Overlays | `mi-dialog`, `mi-drawer`, `[miDialogFooter]` | `MiDialog`, `MiDrawer`, `MiDialogFooter` |
| Display | `mi-badge`, `mi-card` + `[miCardFooter]`, `mi-callout` | `MiBadge`, `MiCard`, `MiCardFooter`, `MiCallout` |
| Context | `[miThemeScope]`, `provideMitena()`, `injectMessages()` | `MiThemeScope` |

Classes carry an `Ms` prefix so they never clash with Angular's own exports such as `Input`.

## Behavior notes

- **Native elements stay native.** `miButton`, `miInput`, `miTextarea` and `miSelect` are attribute selectors on real elements, so `ngModel`, reactive forms, `disabled` and your own attributes work as usual. `MiCheckbox` and `MiSwitch` support `[(checked)]` and implement `ControlValueAccessor` for `ngModel` and `formControl`.
- **MiField** links its label, hint and error to the control inside it (`for`, `aria-describedby`, `aria-invalid`, `required`). Add `miFieldControl` to your own control to get the same wiring.
- **MiDialog** uses the native `<dialog>` through `@mitena-ui/dom`. Focus moves inside on open and back to the trigger on close. Escape and backdrop clicks close it unless you set `[closeOnEscape]="false"` or `[closeOnOutsideClick]="false"`. Bind `[(open)]`, call `show()` and `close()` on a template ref, and listen to `(dismissed)` for the reason (`escape`, `outside`, `close-button`, `programmatic`). It renders in place, so it inherits the surrounding `miThemeScope` palette and `dir`.
- **MiDrawer** is a dialog pinned to the `start` or `end` edge, which flips in right-to-left layouts.
- **MiTabs** follows the ARIA tabs pattern: arrow keys move between tabs (mirrored in RTL), Home and End jump, disabled tabs are skipped. Bind the selected tab with `[(value)]`.
- **Loading buttons** keep focus, set `aria-busy` and swallow clicks before your `(click)` handler runs.
- **Zoneless and SSR.** Components use signals throughout, so they work with `provideZonelessChangeDetection()` or zone.js, and they render with `@angular/platform-server`.

## Localization

English, German and Persian strings are built in. Set the locale app-wide or per subtree:

```ts
bootstrapApplication(App, { providers: [provideMitena({ locale: "de" })] });
```

```html
<section miThemeScope theme="dark" brand="pomegranate" locale="fa">
  <mi-breadcrumb [items]="[{ label: 'خانه', href: '/' }, { label: 'تنظیمات' }]" />
</section>
```

## How it is built

The package is compiled with `ngc` in partial mode, the same format Angular libraries publish, so the Angular CLI links it at build time and your app stays fully ahead-of-time compiled. Without the CLI (for example in a plain Vite app), import `@angular/compiler` before anything else and Angular links it in the browser.

## Docs

- [Angular guide](https://afshinhaghighat.github.io/mitena-ui/guides/angular/)
- [Reference screen](https://afshinhaghighat.github.io/mitena-ui/apps/reference/angular/), the same screen as the [Vue one](https://afshinhaghighat.github.io/mitena-ui/apps/reference/vue/)
- [Component docs](https://afshinhaghighat.github.io/mitena-ui/components/) (pick Angular in the framework switch)

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
