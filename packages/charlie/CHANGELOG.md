# Changelog

All notable changes to `@jcatterall/charlie` are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [semantic versioning](https://semver.org/):

- **Major** (2.0.0): a change that can break an app, such as a renamed prop, a removed component or a token whose meaning changed.
- **Minor** (1.1.0): something new that breaks nothing, such as a component, a prop, a swatch or a shape.
- **Patch** (1.0.1): a fix that changes no API, such as a contrast or spacing correction.

While the version is 0.x, a minor release may break things; each break is listed under **Changed** with what to do.

## [Unreleased]

## [0.2.1] - 2026-12-08

### Fixed

- A `Block` with no `onPress` or `onLongPress` keeps its `label` and `hint`. Since 0.2.0 it dropped them, so a screen reader read only the text on screen, missing any figures a narrow block leaves out. It is read as one item by its label again, and is still not marked disabled.

## [0.2.0] - 2026-12-08

### Added

- `createTheme({ type, radius, elevation })`: a theme can change any step of the type scale, any corner radius and the shadows, for an app whose look is not Soft Blocks. Each one left out keeps the Soft Blocks value, so existing themes look exactly as before.
- The theme carries the resolved `type`, `radius` and `elevation`, and every component reads its corners and shadows from it.
- `textStyle(variant, weight, fonts, type)` takes the theme's scale as a fourth argument; left out, it is the Soft Blocks scale.
- A typeface can be `'system'`, the phone's own face, whose weights are set with `fontWeight` because it has no files to name.
- `elevation` steps `none`, `card` and `float`. Soft Blocks cards stay flat; `float` is the toast's existing shadow.
- `Card` takes `padded`, `tone` (`surface` or `fill`), `outlined` and `elevation`, and passes other view props and a `ref` to its view.
- Types `TypeSpec`, `TypeScale`, `TypeOverrides`, `Radii`, `Elevation`, `ElevationName` and `Face`, and the values `defaultType` and `elevation`.

### Fixed

- The source type-checks in an app that turns on `noUncheckedIndexedAccess`. Metro and TypeScript read charlie's `src` directly, so an app's stricter settings applied to it, and `skipLibCheck` does not cover `.ts` files. charlie now checks itself with that setting on.
- A `Block` with no `onPress` or `onLongPress` is a plain view, not a disabled pressable. A screen reader called it "dimmed", and on the web it blocked clicks and keyboard focus on the buttons and links inside it.
- `Chip` sets `aria-pressed` on the web, where browsers ignore the `aria-selected` it set before on a button.
- `SwitchRow` passes `activeThumbColor` on the web, where react-native-web otherwise paints its own teal thumb while the switch is on.

## [0.1.0] - 2026-12-07

### Added

- Theming: `createTheme` with an app's own areas and optional brand (neutrals, accent, typefaces), `ThemeProvider` with a forced or system scheme, `Register` for typed area names, `useColors`, `useArea`, `useTheme`, `useScheme`.
- 17 ready-made, contrast-checked swatches, and `checkThemeContrast` for any theme in light and dark.
- Eight built-in shapes: pebble, capsule, drop, moon, scallop, arch, squircle, leaf.
- `createTheme({ shapes })`: an app's own PNG shapes, named once and then used by name in areas and `shape` props, typed through `Register`. A theme's shape with a built-in name replaces the built-in one.
- Components: `Text`, `Stack`, `Row`, `Grow`, `Card`, `Button`, `IconButton`, `Icon`, `Chevron`, `Divider`, `Chip`, `ChipGroup`, `Segmented`, `Stepper`, `StepperRow`, `StepButton`, `TextField`, `FormError`, `SwitchRow`, `Tag`, `Spinner`, `Skeleton`, `ListGroup`, `GroupRow`, `ListRow`, `Mark`, `MarkBadge`, `Block`, `BlockTitle`, `Screen`, `Header`, `SheetHeader`, `Section`, `BackButton`, `Pager`, `WarningBanner`, `ChoiceSheet`, `useConfirm`, `IconLine`, `StepList`, `Fact`, `FactRow`, `Tile`, `ChoiceList`, `EmptyState`, `ToastBar`, `ToastProvider`, `useToast`.
- `EmptyState` and `StepList` take a required `area`, so the colour is always the screen's choice.
- An unknown icon name draws nothing and an unknown shape draws a pebble, each with a warning in development, rather than crashing the screen.
- `@jcatterall/charlie/eslint`: the screens lint config. It flags `style` only when given as an expression, so a word such as `<StatusBar style="auto">` passes.
- `@jcatterall/charlie/fonts`: the default typeface files.
- `npx charlie marks`: draws shape masks from SVG paths, with nothing to install.
- `npx charlie skill`: installs the Claude design skill, matched to the installed version.
- Docs for every component, theming, tokens, areas and shapes, accessibility, motion, wording, AI agents and migrating.
