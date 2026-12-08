# Contributing and releasing

## Adding a component

1. Check [the roadmap](packages/charlie/docs/roadmap.md) and the existing components; extend one before adding one.
2. Build it from tokens: `useColors()`, `useArea()`, `space`, `radius`, `Text`. Never a hex colour or `fontWeight`.
3. Give it a test in `packages/charlie/src/__tests__`: query by role and name, check touch targets reach 48 points, check its Reduce Motion version if it animates.
4. Document it in `packages/charlie/docs/components/`, with when to use it, an example, and Do and Don't.
5. Add a live example to `apps/docs/src/examples.tsx`.
6. Add a line under `[Unreleased]` in [the changelog](packages/charlie/CHANGELOG.md).

## Adding a swatch or a shape

- **Swatch**: add it to `src/theme/swatches.ts`. The contrast test checks every swatch in light and dark.
- **Shape**: add its SVG path to `packages/charlie/bin/shapes.mjs`, add its name to `SHAPE_NAMES` in `src/theme/theme.ts` and its image to `BUILTIN` in `src/components/Mark.tsx`, then run `npm run marks`. Check it at 18 and 200 points.

## Versions

charlie follows [semantic versioning](https://semver.org/):

| Change | Version | Example |
|---|---|---|
| Breaks an app | Major | A prop renamed, a component removed, a token's meaning changed |
| Adds something | Minor | A new component, prop, swatch or shape |
| Fixes something | Patch | A spacing or contrast fix with no API change |

While the version is 0.x, minor releases may break things, and the changelog says what to do.

## Releasing

Releases are published to the public npm registry from GitHub Actions, so nobody publishes from a laptop and every release has a provenance record.

1. Move the `[Unreleased]` lines in the changelog under a new version heading with today's date.
2. Bump the version:

   ```bash
   npm version minor -w @jcatterall/charlie --no-git-tag-version
   ```

3. Commit, then tag and push:

   ```bash
   git tag v0.2.0 && git push origin main --tags
   ```

4. The `release` workflow runs the checks, builds, and runs `npm publish`. Apps then update with `npm install @jcatterall/charlie@latest` and `npx charlie skill`.

### One-time setup (already done once it has been done)

1. The very first version has to be published by hand, because npm only allows a trusted publisher on a package that exists: `npm login`, then `npm publish -w @jcatterall/charlie --access public`.
2. On npmjs.com, open the package's Settings, add a **trusted publisher**: GitHub Actions, repository `jcatterall/charlie`, workflow `release.yml`. After that no token is needed.
3. In the GitHub repo settings, set **Pages** to deploy from GitHub Actions, for the docs site.

## Why public npm

| Route | Cost | Install in apps and EAS builds | Version ranges |
|---|---|---|---|
| **Public npm (chosen)** | Free | Works with no token | Yes, `^1.2.0` |
| Git tag dependency | Free | Works, but the package must sit at the repo root, and installs are slower | Only with `#semver:` |
| GitHub Packages | Free within limits | Needs a token in every app and every EAS build, even for public packages | Yes |
| Private npm | Paid per user | Needs a token | Yes |

The repo is public already, so public npm costs nothing extra and needs the least setup.
