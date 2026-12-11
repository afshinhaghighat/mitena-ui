# Releasing

Mitena UI uses [Changesets](https://github.com/changesets/changesets). All `@mitena-ui/*` packages and the docs site share one version, and every merged change ends up in [CHANGELOG.md](CHANGELOG.md), which the docs site renders as its [changelog page](https://afshinhaghighat.github.io/mitena-ui/changelog/). Pending changesets are listed there under **Next release** until they ship, and the header version menu reads the latest version from the same file.

## Choosing the bump

| Bump | Use it for |
| --- | --- |
| `patch` | Fixes, accessibility and visual tuning, docs, demo and example changes |
| `minor` | New components, props, tokens, adapters or packages. While the version is 0.x, also breaking changes: start the summary with `**Breaking:**` and say how to migrate |
| `major` | Only for a big, deliberate step, such as the stable 1.0 release or a redesign that breaks most consumers. Never pick it by default |

Changesets combines the changesets of a release: the highest bump wins, so one `minor` and three `patch` changesets make one minor release.

## Day to day

1. In each pull request that changes a package or the docs site, run `pnpm changeset`, pick the packages and the bump, and write one line for the changelog. Commit the generated file in `.changeset/`.
2. Merge the pull request to `main`. The Release workflow opens or updates a **Version packages** pull request with the bumped versions, the package changelogs and the new entry at the top of `CHANGELOG.md`.
3. Review and merge **Version packages** when you want to cut the release. The workflow then tags `v<version>` and publishes a GitHub Release with the changelog entry as its notes.

Pull requests that touch only CI, scripts or the repository README need no changeset. CI fails a pull request that changes a package or the docs site without one. Add the `skip-changeset` label for the rare exception, such as a release-tooling change that sets versions by hand.

## What the scripts do

- `pnpm version-packages` (`scripts/version-packages.ts`): runs `changeset version`, keeps the registry's own version and the extension example's supported range in step, and merges the new package changelog sections into one `CHANGELOG.md` entry. It needs `GITHUB_TOKEN` to link each change to its pull request.
- `pnpm release` (`scripts/release.ts`): creates the `v<version>` tag and GitHub Release for every `CHANGELOG.md` entry that has none yet, and publishes to npm when `NPM_PUBLISH=true`. It is safe to run again. Add `--dry-run` to see what it would do.

## Turning on npm publishing (maintainer, once)

1. Create the free npm organization `mitena-ui` at https://www.npmjs.com/org/create, so the `@mitena-ui` scope exists. Every package has `publishConfig.access: public`.
2. Create a **granular access token** at npmjs.com → Access Tokens → Generate New Token → Granular Access Token: permission **Read and write** for the `@mitena-ui` scope (or the `mitena-ui` organization), tick **Bypass two-factor authentication**, and pick an expiry. Classic automation tokens no longer exist.
3. Add it as the repository secret `NPM_TOKEN` (Settings → Secrets and variables → Actions → Secrets).
4. Set the repository variable `NPM_PUBLISH` to `true` (same page → Variables).
5. Allow the Release workflow to open its **Version packages** pull request (see [Repository setting](#repository-setting)).

The next merged **Version packages** pull request then builds every package and publishes it to npm with provenance, along with the tag and the GitHub Release. When no changesets are pending, running the Release workflow by hand (Actions → Release → Run workflow) publishes the current version.

### Moving to trusted publishing later

npm plans to stop direct publishing with bypass-2FA tokens (target: January 2027). Once the packages exist on npm, add a trusted publisher to each one (package → Settings → Trusted publishing: GitHub Actions, repository `afshinhaghighat/mitena-ui`, workflow `release.yml`). The workflow already has `id-token: write`. Then delete `NPM_TOKEN`: with npm CLI 11.5.1 or newer, publishing uses OIDC with no token.

## Repository setting

The Release workflow opens pull requests, so Settings → Actions → General → Workflow permissions must have **Allow GitHub Actions to create and approve pull requests** ticked. Without it the workflow fails with "GitHub Actions is not permitted to create or approve pull requests".

## Publishing by hand

```sh
npm login
pnpm install --frozen-lockfile
GITHUB_TOKEN=$(gh auth token) pnpm version-packages   # applies pending changesets
git commit -am "Version packages" && git push
NPM_PUBLISH=true pnpm release                          # npm, tag and GitHub Release
```

## Checks before a release

- `pnpm build && pnpm typecheck && pnpm test`
- `pnpm test:browser` (Chromium locally; CI runs Chromium, Firefox and WebKit)
- `pnpm test:consumers` passes (see `tests/consumers/`), including the zero-JavaScript check for static Astro pages.
- `pnpm --dir examples/acme-extension test:consumer` passes, so the extension still installs and upgrades cleanly.
- `node scripts/design-kit.ts --check` passes, so the Figma kit files match the release.
