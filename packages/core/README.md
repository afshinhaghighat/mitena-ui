# @mitena-ui/core

SSR-safe TypeScript contracts and behavior shared by every Mitena UI adapter (React, Astro, Alpine, plain HTML). It has no dependencies and never touches `window` or `document`; it is compiled without the DOM library, so a DOM access fails the build.

```sh
npm install @mitena-ui/core
```

| Module | What it gives you |
|---|---|
| Variant contracts | `buttonContract`, `dialogContract`, … with the public variant names, defaults, parts and state hooks. Adapters, Storybook controls, docs and the registry's Figma validation all read these. |
| `resolveVariants`, `variantAttributes` | Fill defaults, drop unknown values, turn variants into `data-*` hooks. |
| `createControllable`, `createDisclosure` | Controlled/uncontrolled state with the same semantics in every adapter. |
| `rovingIndex` | Arrow/Home/End navigation that honors orientation, RTL and disabled items. |
| `isPointOutside`, `shouldDismiss` | Shared "click outside" and Escape rules for overlays. |
| `sortRows`, `nextSort`, `filterRows`, `selectionState` | Stable, locale-aware table sorting and accent-insensitive filtering. |
| `getMessages`, `directionOf`, `formatCurrency`, `formatDate` | English, German and Persian UI strings, writing direction and explicit locale/currency formatting. |

```ts
import { buttonContract, resolveVariants, variantAttributes } from "@mitena-ui/core";

const variants = resolveVariants(buttonContract, { intent: "danger" });
// { intent: "danger", size: "md" }
variantAttributes(variants);
// { "data-intent": "danger", "data-size": "md" }
```

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
