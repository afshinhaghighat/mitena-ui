# @motifspan/registry

The versioned component registry for [Motifspan UI](https://github.com/afshinhaghighat/motifspan-ui), plus offline tooling to validate registries, resolve Figma designs against them and generate Code Connect templates. Nothing here needs a Figma login or an API key.

```sh
npm install -D @motifspan/registry
npx motifspan-registry info button
```

## What an entry holds

```json
{
  "id": "motifspan/button",
  "status": "stable",
  "contract": "button",
  "figma": {
    "component": "Button",
    "properties": {
      "Intent": { "type": "variant", "prop": "intent", "values": { "Primary": "primary", "Danger": "danger" } },
      "Label": { "type": "text", "prop": "children" }
    }
  },
  "adapters": {
    "react": { "status": "supported", "package": "@motifspan/react", "export": "Button", "example": "apps/docs/src/examples/button/react.tsx" },
    "vue": { "status": "supported", "package": "@motifspan/vue", "export": "Button", "example": "apps/docs/src/examples/button/vue.vue" },
    "angular": { "status": "supported", "package": "@motifspan/angular", "export": "MsButton", "example": "apps/docs/src/examples/button/angular.ts" }
  },
  "dependencies": [],
  "since": "0.1.0"
}
```

- **Stable IDs** (`motifspan/button`, `acme/order-summary`) survive Figma file duplication. Put `msid:<id>` in each Figma main component's description.
- **Figma file/node references** live in a separate `figma-links.json` per copy of the kit, because a duplicated file has new keys. `null` means unresolved.
- **Variant values** are checked against `@motifspan/core` contracts, the same ones the styles and adapters use.

## CLI

```sh
# Validate the bundled registry, or an extension against it (and check example files exist)
npx motifspan-registry validate
npx motifspan-registry validate ./motifspan.registry.json --root .

# Resolve a recorded Figma frame (from the official Figma MCP server) for a framework
npx motifspan-registry resolve node_modules/@motifspan/registry/fixtures/order-summary.ready.figma.json --framework react
npx motifspan-registry resolve checkout.figma.json --framework react --registry ./motifspan.registry.json

# Generate Code Connect templates (*.figma.ts) from the registry
npx motifspan-registry codeconnect --out figma --links ./figma-links.json
```

`resolve` never guesses. Unmapped instances, variant values outside the contract, IDs from a copied library and unknown variables are reported with a code and a fix:

```
✖ MSR101 [60:2] Instance "Rating" (component "Rating Stars") is not mapped to any registry component.
    → Add a registry entry with figma.component "Rating Stars", add an override in your fork registry, …
✖ MSR102 [60:3] motifspan/button: Intent=Tertiary has no valid "intent" value.
    → Use one of: Primary, Secondary, Ghost, Danger. …
```

## Diagnostic codes

| Code | Meaning |
|---|---|
| MSR001 | Duplicate ID (in the registry, or already defined upstream) |
| MSR002 | Unknown dependency |
| MSR003 | Figma variant value outside the code contract |
| MSR004 | Extension's compatibility range excludes the installed upstream version |
| MSR005 | Unknown adapter, or a supported adapter without package/export |
| MSR006 | Missing example, story, fixture or docs file |
| MSR007 | Malformed ID |
| MSR008 | Extension component uses the upstream `motifspan/` scope |
| MSR009 | Override points to an unknown ID, or duplicate override |
| MSR010 | Two entries map the same Figma component |
| MSR011 | Registry version is not semver |
| MSR012 | Code variant with no Figma variant (warning) |
| MSR101 | Figma instance not mapped / msid unknown |
| MSR102 | Instance uses an invalid variant value |
| MSR103 | Component has no adapter for the chosen framework |
| MSR104 | Figma property without a code mapping (warning) |
| MSR105 | Bound variable with no Motifspan token (warning) |

## API

```ts
import { registry, validateRegistry, resolveFigma, generateCodeConnect } from "@motifspan/registry";
```

The JSON Schema is published as `@motifspan/registry/schema.json` for editor completion.

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
