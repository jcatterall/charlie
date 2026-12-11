# charlie

**Soft Blocks**: a mobile-first, themeable, accessible design system for Expo and React Native apps, published as [`@jcatterall/charlie`](packages/charlie/README.md). The version in this repository is 0.3.0.

```bash
npm install @jcatterall/charlie react-native-sortables@^1.10
```

- **Docs**: https://jamescatterall.dev/charlie (source in [`packages/charlie/docs`](packages/charlie/docs))
- **Changelog**: [`packages/charlie/CHANGELOG.md`](packages/charlie/CHANGELOG.md)
- **Contributing and releasing**: [`CONTRIBUTING.md`](CONTRIBUTING.md)

## This repository

```text
packages/charlie/      the published package
  src/theme/           createTheme, palettes, swatches, tokens, contrast check
  src/components/      every component
  src/grid.ts          the card grid's rules, the @jcatterall/charlie/grid entry
  src/widgets.ts       values for home-screen widgets, the @jcatterall/charlie/widgets entry
  src/assets/marks/    the built-in shapes, drawn by bin/marks.mjs
  src/__tests__/       Jest tests, one file per group
  eslint/              the screens lint config apps extend
  bin/                 the `charlie` command: marks and skill
  skill/SKILL.md       the Claude skill apps install
  docs/                every docs page, shipped in the package
  type-tests/          compiled-only checks of the public types
apps/docs/             the docs site: an Expo Router app exported as static web pages
  src/examples*.tsx    the live examples the docs pages show
```

## Commands

```bash
npm install
```

```bash
npm test
```

```bash
npm run typecheck
```

```bash
npm run lint
```

```bash
npm run docs
```

`npm run docs` serves the docs site locally, and `npm run docs:export` exports it as static pages. `npm run build` builds the package into `packages/charlie/lib`.
