# Changelog

All notable changes to `@jcatterall/charlie` are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [semantic versioning](https://semver.org/):

- **Major** (2.0.0): a change that can break an app, such as a renamed prop, a removed component or a token whose meaning changed.
- **Minor** (1.1.0): something new that breaks nothing, such as a component, a prop, a swatch or a shape.
- **Patch** (1.0.1): a fix that changes no API, such as a contrast or spacing correction.

While the version is 0.x, a minor release may break things; each break is listed under **Changed** with what to do.

## [Unreleased]

Planned as 0.3.0: more components, and a written design language.

### Added

- `FigureCard`: one figure with the figure it is compared with beside it, in muted text with an optional arrow, never coloured as good or bad. `comparison` must be given; `null` says there is nothing to compare with. A block with `area`, a plain card without.
- `Meter`: progress against a goal the person set, as a bar in one colour whatever the figure, with the figures in words.
- `SplitBar`: a whole divided into parts, with a row for each part showing its area's shape, name and figure.
- `BarChart`: a bar for each day, week or step, drawn with plain views. Each bar is a button with a spoken sentence, a tapped bar is named above the bars, and `average` draws a dashed line. `ChartLegend` names series by shape as well as colour.
- `RangeBar`: spans along one stretch of time or distance, with ticks, a "now" marker and one spoken sentence in place of the picture. An expected span is a dashed outline.
- `Timeline`, `TimelineItem` and `TimelineNow`: events in order down a rail. The node's shape says done, upcoming or overdue, so colour only says which area.
- `Avatar` and `AvatarStack`: a person as initials on a round patch, read aloud as their name.
- `WeekStrip`: a week of days to choose from.
- `SearchField`: a box that filters a list as you type, with a clear button.
- `Notice`: a message that stays in a page until it is dealt with, in four tones told apart by symbol and spoken word.
- `Disclosure`: a row that opens more detail in place, announced as expanded or collapsed.
- `ActionSheet`: the things that can be done to one item, from a "More" button.
- `useStacked()` and `STACK_SCALE`: true once the phone's text is 1.6 times the usual size, when things that sit side by side should stack.
- The `warning` icon.
- A written design language: a new [Design language](docs/design-language.md) page, and guides for [layout and density](docs/layout.md), [colour roles](docs/colour.md), [giving feedback](docs/giving-feedback.md), [data display](docs/data-display.md), [forms](docs/forms.md) and [empty states](docs/empty-states.md). Principles, wording, motion and accessibility gain do and don't examples in code.
- [Screen patterns](docs/screen-patterns.md): a list with add, a form sheet, a details page and a dashboard of figures, each as a whole screen file.
- Docs pages for figures and charts, the timeline, and people and days. Every component section now has a props table.
- The Claude skill names the new components and carries the design language's rules.

### Changed

- `checkThemeContrast` also checks each area's mark colour against the page, cards and quiet fills (3:1), because charts, range bars and timelines draw it there. Every built-in swatch passes. A theme with its own mark colours may see new failures in its contrast test: darken the mark in light mode, or lighten it in dark mode, until it passes.
- `ChoiceSheet` and `ActionSheet` share one panel. `ChoiceSheet` looks and behaves as before.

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
