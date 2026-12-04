# @motifspan/astro

Native Astro components for [Motifspan UI](https://github.com/afshinhaghighat/motifspan-ui).

Static components (buttons, cards, badges, layout, forms, accordion, breadcrumb) render plain HTML and ship **zero JavaScript**. Interactive components (dialog, tabs, menu, header drawer) include one small hoisted script that binds the framework-free controllers from [`@motifspan/dom`](../dom). No React, Vue or Alpine runtime is loaded.

## Install

```sh
pnpm add @motifspan/astro @motifspan/styles
```

Import the stylesheet once, for example in your base layout:

```astro
---
import "@motifspan/styles";
---
```

## Usage

```astro
---
import { Button, Card, Dialog, Input, Stack, ThemeScope } from "@motifspan/astro";
---
<ThemeScope theme="auto" brand="motif" root>
  <Card title="Invite your team">
    <p>Teammates get access to every project.</p>
    <Button slot="footer" data-ms-open="invite">Invite</Button>
  </Card>

  <Dialog id="invite" title="Invite a teammate" description="We'll email them a link.">
    <Stack>
      <Input label="Email" type="email" name="email" required hint="Use their work address" />
    </Stack>
    <Fragment slot="footer">
      <Button intent="secondary" data-ms-close>Cancel</Button>
      <Button type="submit" form="invite-form">Send invite</Button>
    </Fragment>
  </Dialog>
</ThemeScope>
```

Any element with `data-ms-open="<dialog id>"` opens the dialog; any element with `data-ms-close` inside it closes it. Focus moves into the dialog, returns to the trigger on close, and Escape or a backdrop click dismisses (both configurable). The dialog renders in place on the native top layer, so it inherits the surrounding theme, brand and text direction.

Deep imports keep bundles minimal: `import Button from "@motifspan/astro/Button.astro"`.

### View transitions

The controller scripts re-run on `astro:page-load`, and already-bound elements are skipped, so components keep working with `<ClientRouter />`.

## Components

| Component | JS | Notes |
| --- | --- | --- |
| `Button`, `IconButton` | none | `href` renders a link. `intent`, `size`, `loading`, `fullWidth`. |
| `Card`, `Badge`, `Callout`, `Avatar`, `Skeleton`, `EmptyState` | none | Variants come from `@motifspan/core` contracts. |
| `Stack`, `Inline`, `Grid`, `Container`, `Section`, `Heading` | none | Layout primitives with token-based gaps. |
| `Field`, `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup` | none | Pass `label`, `hint`, `error` and the control is wired with `for`, `aria-describedby` and `aria-invalid`. `Checkbox switch` renders a switch. |
| `Accordion` | none | Native `<details>`; `exclusive` uses `<details name>`. |
| `Breadcrumb`, `Footer`, `ThemeScope` | none | `ThemeScope` derives `dir` from `locale`. |
| `Dialog` | ~3 kB | Modal, alert dialog (`role="alertdialog"`) or drawer (`placement="start" \| "end"`). |
| `Tabs` | shared | Automatic activation, arrow keys follow `dir`. Panels are named slots. |
| `Menu` | shared | Menu button with arrow keys, Escape and outside-click dismissal. |
| `Header` | shared | Sticky header; narrow screens open the nav in a drawer. |

Tabs and accordion panels use named slots matching each item's `value`:

```astro
<Tabs label="Account" items={[{ value: "profile", label: "Profile" }, { value: "billing", label: "Billing" }]}>
  <div slot="profile">…</div>
  <div slot="billing">…</div>
</Tabs>
```

## Mixing with islands

Use these components for the static shell and drop React islands (`@motifspan/react` with `client:*`) only where you need app state. Both read the same tokens and class names, so they look identical side by side.

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
