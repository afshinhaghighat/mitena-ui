# Changesets

Every pull request that changes a published package adds a changeset:

```sh
pnpm changeset
```

All `@mitena-ui/*` packages are versioned together (a fixed group), so a theme or contract change never leaves adapters on mismatched versions. While the project is 0.x, breaking changes bump the minor version.

Releasing is described in [RELEASING.md](../RELEASING.md).
