# @mitena-ui/astro

Native Astro components for [Mitena UI](https://github.com/afshinhaghighat/mitena-ui).

Static components (buttons, cards, badges, layout, forms, accordion, breadcrumb) render plain HTML and ship **zero JavaScript**. Interactive components (dialog, tabs, menu, header drawer) hydrate with **[Alpine.js](https://alpinejs.dev) and [HTMX](https://htmx.org)**: they render Alpine directives on accessible, server-rendered HTML and load one shared client module, so a page pulls in the client layer once, and only if it uses one of them. No React or Vue runtime is loaded.

## Install

```sh
pnpm add @mitena-ui/astro @mitena-ui/styles
```

Import the stylesheet once, for example in your base layout:

```astro
---
import "@mitena-ui/styles";
---
```

## Usage

```astro
---
import { Button, Card, Dialog, Input, Stack, ThemeScope } from "@mitena-ui/astro";
---
<ThemeScope theme="auto" brand="mitena" root>
  <Card title="Invite your team">
    <p>Teammates get access to every project.</p>
    <Button slot="footer" data-mi-open="invite">Invite</Button>
  </Card>

  <Dialog id="invite" title="Invite a teammate" description="We'll email them a link.">
    <Stack>
      <Input label="Email" type="email" name="email" required hint="Use their work address" />
    </Stack>
    <Fragment slot="footer">
      <Button intent="secondary" data-mi-close>Cancel</Button>
      <Button type="submit" form="invite-form">Send invite</Button>
    </Fragment>
  </Dialog>
</ThemeScope>
```

Any element with `data-mi-open="<dialog id>"` opens the dialog; any element with `data-mi-close` inside it closes it. Focus moves into the dialog, returns to the trigger on close, and Escape or a backdrop click dismisses (both configurable). The dialog renders in place on the native top layer, so it inherits the surrounding theme, brand and text direction.

Deep imports keep bundles minimal: `import Button from "@mitena-ui/astro/Button.astro"`.

## Alpine and HTMX

`Dialog`, `Tabs`, `Menu` and `Header` import `@mitena-ui/astro/client`, which starts Alpine with the [`@mitena-ui/alpine`](../alpine) plugin (focus, keyboard and dismissal behavior) and exposes HTMX as `window.htmx`. Both are dependencies of this package, so there is nothing else to install.

Extra attributes go to each component's root element, so HTMX and Alpine attributes work on them directly:

```astro
---
import { Menu, Tabs } from "@mitena-ui/astro";
---
<!-- HTMX loads a panel the first time it is shown -->
<Tabs label="Project" items={[{ value: "overview", label: "Overview" }, { value: "activity", label: "Activity" }]}>
  <p slot="overview">Status, owners and milestones.</p>
  <div slot="activity" hx-get="/fragments/activity.html" hx-trigger="intersect once">Loading…</div>
</Tabs>

<!-- Alpine listens to component events -->
<div x-data="{ picked: '' }" x-on:mi-select="picked = $event.detail.value">
  <Menu label="Actions" items={[{ label: "Rename" }, { label: "Archive", tone: "danger" }]} />
  <p x-text="picked"></p>
</div>
```

Events: `mi-open` and `mi-close` (Dialog), `mi-change` (Tabs), `mi-select` (Menu). Inside a dialog, Alpine expressions can call `show()` and `hide()`, for example `x-on:htmx:after-request="hide()"` on a form.

Already running Alpine through `@astrojs/alpinejs`? Call `Alpine.plugin(mitena)` in its entrypoint. The client module then reuses your `window.Alpine` (and an existing `window.htmx`) instead of starting a second copy.

### View transitions

Alpine watches the document for new elements, so components keep working after HTMX swaps and with `<ClientRouter />`, with no re-init calls.

## Components

| Component | JS | Notes |
| --- | --- | --- |
| `Button`, `IconButton` | none | `href` renders a link. `intent`, `size`, `loading`, `fullWidth`. |
| `Card`, `Badge`, `Callout`, `Avatar`, `Skeleton`, `EmptyState` | none | Variants come from `@mitena-ui/core` contracts. |
| `Stack`, `Inline`, `Grid`, `Container`, `Section`, `Heading` | none | Layout primitives with token-based gaps. |
| `Field`, `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup` | none | Pass `label`, `hint`, `error` and the control is wired with `for`, `aria-describedby` and `aria-invalid`. `Checkbox switch` renders a switch. |
| `Accordion` | none | Native `<details>`; `exclusive` uses `<details name>`. |
| `Breadcrumb`, `Footer`, `ThemeScope` | none | `ThemeScope` derives `dir` from `locale`. |
| `Dialog` | Alpine + HTMX | Modal, alert dialog (`role="alertdialog"`) or drawer (`placement="start" \| "end"`). |
| `Tabs` | Alpine + HTMX | Automatic activation, arrow keys follow `dir`. Panels are named slots. |
| `Menu` | Alpine + HTMX | Menu button with arrow keys, Escape and outside-click dismissal. |
| `Header` | Alpine + HTMX | Sticky header; narrow screens open the nav in a drawer. |

Tabs and accordion panels use named slots matching each item's `value`:

```astro
<Tabs label="Account" items={[{ value: "profile", label: "Profile" }, { value: "billing", label: "Billing" }]}>
  <div slot="profile">…</div>
  <div slot="billing">…</div>
</Tabs>
```

## Mixing with islands

Use these components for the static shell and drop React islands (`@mitena-ui/react` with `client:*`) only where you need app state. Both read the same tokens and class names, so they look identical side by side.

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
