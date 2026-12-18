# Releasing

Mitena UI uses [Changesets](https://github.com/changesets/changesets). All `@mitena-ui/*` packages and the docs site share one version, and every merged change ends up in [CHANGELOG.md](CHANGELOG.md), which the docs site renders as its [changelog page](https://afshinhaghighat.github.io/mitena-ui/changelog/). Pending changesets are listed there under **Next release** until they ship, and the header version menu reads the latest version from the same file.

## Choosing the bump

| Bump | Use it for |
| --- | --- |
| `patch` | Fixes, accessibility and visual tuning, docs, demo and example changes |
| `minor` | New components, props, tokens, adapters or packages. While the version is 0.x, also breaking changes: start the summary with `**Breaking:**` and say how to migrate |
| `major` | Only for a big, deliberate step, such as the stable 1.0 release or a redesign that breaks most consumers. Never pick it by default |

Changesets combines the changesets of a release: the highest bump wins, so one `minor` and three `patch` changesets make one minor release.

## Branches

- `stage` is the default branch. Every pull request targets it, and versioning happens there.
- `prod` is what is released. It only receives `stage`, through a promotion pull request (`stage` → `prod`). Each push to `prod` tags, publishes and deploys the docs site to GitHub Pages.

Never commit to `prod` directly, so `stage` never falls behind it.

## Day to day

1. In each pull request that changes a package or the docs site, run `pnpm changeset`, pick the packages and the bump, and write one line for the changelog. Commit the generated file in `.changeset/`.
2. Merge the pull request to `stage`. The Release workflow opens or updates a **Version packages** pull request (into `stage`) with the bumped versions, the package changelogs and the new entry at the top of `CHANGELOG.md`.
3. Review and merge **Version packages** when you want to cut the release.
4. Open a pull request from `stage` to `prod` and merge it (use a merge commit, not squash, so the branches stay in step). The workflow then tags `v<version>`, publishes a GitHub Release with the changelog entry as its notes, and the Pages workflow deploys the docs site.

Pull requests that touch only CI, scripts or the repository README need no changeset. CI fails a pull request that changes a package or the docs site without one. Add the `skip-changeset` label for the rare exception, such as a release-tooling change that sets versions by hand.

## What the scripts do

- `pnpm version-packages` (`scripts/version-packages.ts`): runs `changeset version`, keeps the registry's own version and the extension example's supported range in step, and merges the new package changelog sections into one `CHANGELOG.md` entry. It needs `GITHUB_TOKEN` to link each change to its pull request.
- `pnpm release` (`scripts/release.ts`): creates the `v<version>` tag and GitHub Release for every `CHANGELOG.md` entry that has none yet, and publishes to npm when `NPM_PUBLISH=true`. It is safe to run again. Add `--dry-run` to see what it would do.

## Turning on npm publishing (maintainer, once)

1. Create the npm organization `mitena-ui` (https://www.npmjs.com/org/create) so the `@mitena-ui` scope exists.
2. Create an npm **automation** token with publish access and add it as the repository secret `NPM_TOKEN`.
3. Set the repository variable `NPM_PUBLISH` to `true` (Settings → Secrets and variables → Actions → Variables).

The next promotion of `stage` to `prod` then publishes to npm with provenance as well. To publish the current version right away, run the Release workflow by hand on `prod` (Actions → Release → Run workflow, branch `prod`).

## Repository setting

The Release workflow opens pull requests, so Settings → Actions → General → Workflow permissions must allow GitHub Actions to create pull requests.

## Publishing by hand

```sh
npm login
pnpm install --frozen-lockfile
GITHUB_TOKEN=$(gh auth token) pnpm version-packages   # applies pending changesets
git commit -am "Version packages" && git push          # on stage, then promote stage to prod
NPM_PUBLISH=true pnpm release                          # npm, tag and GitHub Release
```

## Checks before a release

- `pnpm build && pnpm typecheck && pnpm test`
- `pnpm test:browser` (Chromium locally; CI runs Chromium, Firefox and WebKit)
- `pnpm test:consumers` passes (see `tests/consumers/`), including the zero-JavaScript check for static Astro pages.
- `pnpm --dir examples/acme-extension test:consumer` passes, so the extension still installs and upgrades cleanly.
- `node scripts/design-kit.ts --check` passes, so the Figma kit files match the release.
