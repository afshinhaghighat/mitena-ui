# @mitena-ui/registry

The versioned component registry for [Mitena UI](https://github.com/afshinhaghighat/mitena-ui), plus offline tooling to validate registries, resolve Figma designs against them and generate Code Connect templates. Nothing here needs a Figma login or an API key.

```sh
npm install -D @mitena-ui/registry
npx mitena-registry info button
```

## What an entry holds

```json
{
  "id": "mitena/button",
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
    "react": { "status": "supported", "package": "@mitena-ui/react", "export": "Button", "example": "apps/docs/src/examples/button/react.tsx" },
    "vue": { "status": "supported", "package": "@mitena-ui/vue", "export": "Button", "example": "apps/docs/src/examples/button/vue.vue" },
    "angular": { "status": "supported", "package": "@mitena-ui/angular", "export": "MiButton", "example": "apps/docs/src/examples/button/angular.ts" }
  },
  "dependencies": [],
  "since": "0.1.0"
}
```

- **Stable IDs** (`mitena/button`, `acme/order-summary`) survive Figma file duplication. Put `miid:<id>` in each Figma main component's description.
- **Figma file/node references** live in a separate `figma-links.json` per copy of the kit, because a duplicated file has new keys. `null` means unresolved.
- **Variant values** are checked against `@mitena-ui/core` contracts, the same ones the styles and adapters use.

## CLI

```sh
# Validate the bundled registry, or an extension against it (and check example files exist)
npx mitena-registry validate
npx mitena-registry validate ./mitena.registry.json --root .

# Resolve a recorded Figma frame (from the official Figma MCP server) for a framework
npx mitena-registry resolve node_modules/@mitena-ui/registry/fixtures/order-summary.ready.figma.json --framework react
npx mitena-registry resolve checkout.figma.json --framework react --registry ./mitena.registry.json

# Generate Code Connect templates (*.figma.ts) from the registry
npx mitena-registry codeconnect --out figma --links ./figma-links.json
```

`resolve` never guesses. Unmapped instances, variant values outside the contract, IDs from a copied library and unknown variables are reported with a code and a fix:

```
✖ MIR101 [60:2] Instance "Rating" (component "Rating Stars") is not mapped to any registry component.
    → Add a registry entry with figma.component "Rating Stars", add an override in your fork registry, …
✖ MIR102 [60:3] mitena/button: Intent=Tertiary has no valid "intent" value.
    → Use one of: Primary, Secondary, Ghost, Danger. …
```

## Diagnostic codes

| Code | Meaning |
|---|---|
| MIR001 | Duplicate ID (in the registry, or already defined upstream) |
| MIR002 | Unknown dependency |
| MIR003 | Figma variant value outside the code contract |
| MIR004 | Extension's compatibility range excludes the installed upstream version |
| MIR005 | Unknown adapter, or a supported adapter without package/export |
| MIR006 | Missing example, story, fixture or docs file |
| MIR007 | Malformed ID |
| MIR008 | Extension component uses the upstream `mitena/` scope |
| MIR009 | Override points to an unknown ID, or duplicate override |
| MIR010 | Two entries map the same Figma component |
| MIR011 | Registry version is not semver |
| MIR012 | Code variant with no Figma variant (warning) |
| MIR101 | Figma instance not mapped / miid unknown |
| MIR102 | Instance uses an invalid variant value |
| MIR103 | Component has no adapter for the chosen framework |
| MIR104 | Figma property without a code mapping (warning) |
| MIR105 | Bound variable with no Mitena UI token (warning) |

## API

```ts
import { registry, validateRegistry, resolveFigma, generateCodeConnect } from "@mitena-ui/registry";
```

The JSON Schema is published as `@mitena-ui/registry/schema.json` for editor completion.

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
