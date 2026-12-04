# @acme/motifspan-extension

A complete, working example of extending [Motifspan UI](https://afshinhaghighat.github.io/motifspan-ui/) from a fork or add-on package. It adds one fork-owned component, **Order Summary** (`acme/order-summary`), built only from public Motifspan exports, and ships it with its own registry, tests, story, docs example and release cycle.

`@acme` is an example scope and this package is not published. Copy the folder as the starting point for your own extension.

- Live example: [afshinhaghighat.github.io/motifspan-ui/extend/order-summary/](https://afshinhaghighat.github.io/motifspan-ui/extend/order-summary/)
- Walkthrough: [Extend and fork](https://afshinhaghighat.github.io/motifspan-ui/extend/)
- Story: Storybook → Extensions / Acme / Order Summary

## What's inside

| Path | Purpose |
| --- | --- |
| `src/OrderSummary.tsx` | The component: Card, Badge, Button, Callout and Skeleton from `@motifspan/react` |
| `src/labels.ts` | English, German and Persian labels; every string can be overridden |
| `src/order-summary.css` | Layout only, using Motifspan tokens, so every theme and brand applies |
| `registry.json` | The fork registry: ID, Figma mapping, dependencies, states, adapters, upstream range |
| `examples/order-summary/react.tsx` | The documented example used by the docs site |
| `stories/OrderSummary.stories.tsx` | Storybook stories for every state |
| `test/` | Component tests (states, keyboard retry, locales, SSR, theming) and registry tests (validation, Figma resolution) |
| `scripts/consumer-test.ts` | Packs everything, installs it in a clean app, then upgrades upstream and tests again |

## Usage

```sh
pnpm add @acme/motifspan-extension @motifspan/react @motifspan/styles
```

```tsx
import "@motifspan/styles";
import "@acme/motifspan-extension/styles.css";
import { Button } from "@motifspan/react";
import { OrderSummary } from "@acme/motifspan-extension";

<OrderSummary
  status={status}            // "ready" | "loading" | "error"
  order={order}              // { number, currency, lines, shipping?, discount?, tax?, payment }
  locale="de-DE"             // optional; defaults to the nearest MotifspanProvider
  onRetry={reload}           // shown as a "Try again" button in the error state
  retrying={isReloading}
  actions={<Button>Track order</Button>}
/>
```

| State | Behavior |
| --- | --- |
| `ready` | Lines and totals formatted with `Intl.NumberFormat` in the order currency; payment badge; optional actions |
| `loading` | The region is `aria-busy`, a polite status announces loading, skeletons replace numbers |
| `error` | A `role="alert"` callout and a keyboard-accessible retry button that keeps focus while retrying |

## Scripts

```sh
pnpm build           # compile to dist/
pnpm test            # vitest: component and registry tests
pnpm typecheck
pnpm validate        # motifspan-registry validate registry.json --root .
pnpm test:consumer   # clean install, upstream 0.1.0 → 0.1.1 upgrade, out-of-range check
```

The consumer test packs the upstream packages and this extension as tarballs, installs them with npm into a new app outside the workspace, renders every state on the server and validates the registry. It then re-versions upstream to a patch release, upgrades only upstream and runs the checks again. Finally it installs an upstream version outside `extends.range` and expects the registry check to fail with `MSR004`.

## Using it with the Figma MCP server

Pass the fork registry first so `acme/*` resolves to this package and everything else to Motifspan:

```sh
pnpm motifspan-registry resolve frame.json --framework react \
  --registry node_modules/@acme/motifspan-extension/registry.json
```

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
