# Changesets

Every pull request that changes a package or the docs site adds a changeset:

```sh
pnpm changeset
```

Pick `patch` for fixes and small improvements and `minor` for new features. While the project is 0.x, breaking changes are also `minor`, with a summary that starts with `**Breaking:**`. Keep `major` for a big, deliberate step such as 1.0.

All `@mitena-ui/*` packages and the docs site are versioned together (a fixed group), so a theme or contract change never leaves adapters on mismatched versions, and each release has one entry in [CHANGELOG.md](../CHANGELOG.md).

Releasing is described in [RELEASING.md](../RELEASING.md).
