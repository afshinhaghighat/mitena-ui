# @motifspan/react

Typed React components for [Motifspan UI](https://github.com/afshinhaghighat/motifspan-ui). Native attributes and refs are forwarded, variants come from shared contracts, and stateful components work controlled or uncontrolled. Server rendering is safe; interactive components are marked `"use client"`.

```sh
npm install @motifspan/react @motifspan/styles
```

```tsx
import "@motifspan/styles";
import { Button, Dialog, Field, Input, ThemeScope } from "@motifspan/react";

export function Invite() {
  return (
    <ThemeScope theme="light" root>
      <Dialog
        title="Invite a teammate"
        description="They get an email with a sign-in link."
        trigger={<Button>Invite</Button>}
        footer={<Button type="submit" form="invite">Send invite</Button>}
      >
        <form id="invite">
          <Field label="Email" required>
            <Input type="email" name="email" autoComplete="email" />
          </Field>
        </form>
      </Dialog>
    </ThemeScope>
  );
}
```

## Components

| Area | Components |
|---|---|
| Actions | `Button`, `IconButton`, `ButtonGroup` |
| Overlays | `Dialog`, `AlertDialog`, `Drawer`, `Menu`, `Tooltip`, `ToastProvider` + `useToast` |
| Forms | `Field`, `Input`, `Textarea`, `Select`, `SearchInput`, `PasswordInput`, `Checkbox`, `RadioGroup`, `Switch`, `SegmentedControl`, `ErrorSummary` |
| Navigation | `Tabs`, `Accordion`, `Breadcrumb`, `Pagination`, `NavList`, `AppShell` |
| Display | `Card` (+ `CardHeader`, `CardTitle`, `CardBody`, `CardFooter`, `CardMedia`, `CardLink`), `Badge`, `Callout`, `Skeleton`, `Spinner`, `Progress`, `Avatar`, `EmptyState`, `Stat`, `DescriptionList` |
| Data | `DataTable` (sortable, selectable, bulk actions, loading and empty states) |
| Layout | `Stack`, `Inline`, `Grid`, `Container`, `Section`, `Heading`, `VisuallyHidden` |
| Context | `ThemeScope`, `MotifspanProvider` (locale + strings: English, German, Persian built in) |

## Behavior notes

- **Dialog** uses the native `<dialog>`: focus moves inside on open and back to the trigger on close; Escape and backdrop clicks close unless you set `closeOnEscape={false}` / `closeOnOutsideClick={false}`. It renders where you use it, so it inherits the surrounding `ThemeScope` palette and `dir` with no portal.
- **Field** links its label, hint and error to the control (`aria-describedby`, `aria-invalid`, `required`). Use `useFieldControl` to wire a custom control.
- **DataTable** sorts with `Intl.Collator` (numeric), exposes `aria-sort` and announces sort changes. Filter in your app and pass the filtered rows.
- **Toasts** render into the nearest `ThemeScope`, so they keep its theme and direction.

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
