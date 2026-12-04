# @motifspan/vue

Vue 3 components for [Motifspan UI](https://github.com/afshinhaghighat/motifspan-ui). They render the same markup, read the same variant contracts and share the same dialog and keyboard behavior as the React, Astro and Alpine adapters, so a screen looks and behaves the same whichever framework renders it.

```sh
npm install @motifspan/vue @motifspan/styles
```

```vue
<script setup lang="ts">
import "@motifspan/styles";
import { ref } from "vue";
import { Button, Dialog, Field, Input, ThemeScope } from "@motifspan/vue";

const email = ref("");
</script>

<template>
  <ThemeScope theme="light" root>
    <Dialog title="Invite a teammate" description="They get an email with a sign-in link.">
      <template #trigger="{ open, expanded }">
        <Button :aria-expanded="expanded" @click="open">Invite</Button>
      </template>

      <form id="invite">
        <Field label="Email" required>
          <Input v-model="email" type="email" name="email" autocomplete="email" />
        </Field>
      </form>

      <template #footer="{ close }">
        <Button intent="ghost" @click="close">Cancel</Button>
        <Button type="submit" form="invite">Send invite</Button>
      </template>
    </Dialog>
  </ThemeScope>
</template>
```

## Components

This first release covers the forms, navigation and overlays slice. The rest of the catalog still works in Vue templates as plain HTML with the `ms-*` classes from `@motifspan/styles`.

| Area | Components |
|---|---|
| Actions | `Button`, `IconButton` |
| Forms | `Field`, `Input`, `Textarea`, `Select`, `Checkbox`, `Switch` (all with `v-model`) |
| Navigation | `Tabs`, `Breadcrumb` |
| Overlays | `Dialog`, `Drawer` |
| Display | `Badge`, `Card`, `Callout` |
| Context | `ThemeScope`, `MotifspanProvider` + `useMessages` (English, German, Persian built in) |

## Behavior notes

- **Dialog** uses the native `<dialog>` through `@motifspan/dom`. Focus moves inside on open and back to the trigger on close. Escape and backdrop clicks close it unless you set `:close-on-escape="false"` or `:close-on-outside-click="false"`. Use it controlled with `v-model:open`, or uncontrolled with `default-open`. `openChange` reports why it closed (`"escape"`, `"outside"`, `"close-button"`). It renders in place, so it inherits the surrounding `ThemeScope` palette and `dir`.
- **Drawer** is a `Dialog` pinned to the `start` or `end` edge, which flips in right-to-left layouts.
- **Field** links its label, hint and error to the control (`aria-describedby`, `aria-invalid`, `required`). Call `useFieldControl()` inside a custom control to get the same wiring.
- **Tabs** follows the ARIA tabs pattern: arrow keys move between tabs (mirrored in RTL), Home and End jump, disabled tabs are skipped. Put each panel in a slot named after its tab's `value`.
- **Checkbox** supports `indeterminate`, which sets `aria-checked="mixed"`.
- **Server rendering** works with `vue/server-renderer` and Nuxt. Ids come from Vue's `useId`, so they match between server and client.

## Theming

Wrap any subtree in `ThemeScope` to change theme, brand, direction or language:

```vue
<ThemeScope theme="dark" brand="pomegranate" dir="rtl" locale="fa">
  <Breadcrumb :items="[{ label: 'خانه', href: '/' }, { label: 'تنظیمات' }]" />
</ThemeScope>
```

With Tailwind CSS 4, add `@import "@motifspan/styles/tailwind.css";` after `@import "tailwindcss";` to use the `ms-*` color utilities and the `ms-dark:`, `ms-rtl:` and `ms-open:` variants in your own templates.

## Docs

- [Vue guide](https://afshinhaghighat.github.io/motifspan-ui/guides/vue/)
- [Component docs](https://afshinhaghighat.github.io/motifspan-ui/components/) (pick Vue in the framework switch)

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
