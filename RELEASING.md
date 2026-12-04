# Releasing

Motifspan uses [Changesets](https://github.com/changesets/changesets). All `@motifspan/*` packages share one version.

## Day to day

1. Add a changeset to each pull request that changes a package: `pnpm changeset`.
2. Merge to `main`. The Release workflow keeps a **Version packages** pull request up to date with the bumped versions and changelogs.
3. Merge that pull request to publish.

## First-time setup (maintainer)

1. Create the npm organization `motifspan` (https://www.npmjs.com/org/create) so the `@motifspan` scope exists.
2. Create an npm **automation** token with publish access and add it as the repository secret `NPM_TOKEN`.
3. Set the repository variable `NPM_PUBLISH` to `true` (Settings → Secrets and variables → Actions → Variables).

## Publishing by hand

```sh
npm login
pnpm install --frozen-lockfile
pnpm changeset version   # applies pending changesets
pnpm release             # builds and runs `changeset publish`
git push --follow-tags
```

## Checks before a release

- `pnpm build && pnpm typecheck && pnpm test`
- `pnpm test:browser` (Chromium locally; CI runs Chromium, Firefox and WebKit)
- Consumer fixtures pass (see `fixtures/`), including the zero-JavaScript check for static Astro pages.
