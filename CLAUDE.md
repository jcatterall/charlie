# Working on charlie

charlie is a public, mobile-first React Native design system for Expo apps (`@jcatterall/charlie`). Several private apps depend on it.

## Rules for this repo

- **This repo is public.** Never copy anything from the apps that use charlie: no app names, area names from a real app, people's names, back-end details, product plans or wording that belongs to one app. Examples use neutral subjects such as gardening, notes or tasks.
- **Read `packages/charlie/skill/SKILL.md` first.** It is the design rules apps follow, and charlie's own components must follow them too.
- **Every component change comes with**: a test in `packages/charlie/src/__tests__` (role and label queries, 48-point touch targets, a Reduce Motion still version if it animates), its docs page in `packages/charlie/docs/components/`, a live example in `apps/docs/src/examples.tsx` when it is visual, and a line under `[Unreleased]` in `packages/charlie/CHANGELOG.md`.
- **Colours only through `useColors()` or `useArea()`**, called inside the component. No hex values outside `src/theme/`.
- **Text only through `Text` and `textStyle()`**, never `fontWeight`.
- **No new native dependencies** without a very good reason: each one forces every app into a new native build and breaks over-the-air updates. Shapes are PNG masks for this reason.
- **Peer dependencies stay compatible with Expo SDK 58.** Check the versioned Expo docs (https://docs.expo.dev/versions/v58.0.0/) for any Expo API.
- **Semver.** A renamed or removed prop, component or token is a breaking change. See `CONTRIBUTING.md`.
- **Comments** only where the code cannot say why.

## Checks before calling work done

```bash
npm test && npm run typecheck && npm run lint
```

For visual changes, also run the docs site (`npm run docs`) and look at the change in light and dark, at phone width.
