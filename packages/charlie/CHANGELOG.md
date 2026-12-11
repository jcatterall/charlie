# Changelog

All notable changes to `@jcatterall/charlie` are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [semantic versioning](https://semver.org/):

- **Major** (2.0.0): a change that can break an app, such as a renamed prop, a removed component or a token whose meaning changed.
- **Minor** (1.1.0): something new that breaks nothing, such as a component, a prop, a swatch or a shape.
- **Patch** (1.0.1): a fix that changes no API, such as a contrast or spacing correction.

While the version is 0.x, a minor release may break things; each break is listed under **Changed** with what to do.

## [Unreleased]

Planned as 0.3.0: more components, and a written design language.

### Added

- A card grid people arrange themselves, lifted from Chuckleberry's Today so both apps share it ([Card grid](docs/components/grid.md)). `BlockGrid` (was Chuckleberry's `HomeGrid`): cards dragged to a new place, removed and switched between half and full width, with a long press to start. `BlockCard` (was `HomeCard`): a block at the grid's one height, `CARD_H`. `EditBar`: the cards that can be added, and Done. `GestureRoot`. They need `react-native-sortables` 1.10, now an optional peer dependency.
- `@jcatterall/charlie/grid`: the grid's rules as plain functions, with nothing from React Native, so a web app or a data layer can share them: `parseCards`, `packCards`, `moveCard`, `orderCards`, `resizeCard`, `removeCard`, `addCard`, `hiddenCards`, `resizeTarget`, `dropIndex` and `rowPartners`.
- `MiniBars`: a week of small bars for a full-width card, such as a week's rain, read aloud as one sentence. A day with nothing is a flat line.
- `@jcatterall/charlie/widgets`: what a home-screen widget needs as plain values, with nothing from React Native at run time. `widgetPalette(theme)` gives the theme's colours as hex, each area with its block, mark and corner-shape colours as `Block` draws them; `SHAPE_PATHS` and `shapeSvg` give the shapes as SVG for Android, the same outlines as the PNGs; `widgetFonts` names the font files. A new guide, [Home-screen widgets](docs/widgets.md), says how a widget matches the app at each size, what never goes in one, and the platform traps found in two apps.
- `RichText`: a line given as runs, some italic, for botanical names (`[{ text: 'Rosa', italic: true }, { text: " 'Compassion'" }]`). `Text` takes runs as children, and `GroupRow` `title` and `subtitle`, `ListRow` `label`, `PhotoTile` `title` and `subtitle` and `Header` `subtitle` take them in place of a string; strings work as before, and screen readers hear the plain words (`plainText`). Italic runs use the new `fonts.italic` face: Figtree Italic, whose four files are added to `fontFiles`; a theme without one gets a slanted upright file.
- `SearchField` `autoFocus`: raises the keyboard as the box appears, for a screen whose whole point is to search.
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
- `MoreButton`: a dashed, full-width row that invites more, such as "Add plant" under a list. A plus on a small badge, or three dots (`icon="more"`) for a row that opens a list.
- `MenuTile`: a place to go, as a large row on its own surface with a symbol on a round badge, a title, one line on what is there and an arrow. `area` colours the badge.
- `PhotoTile` and `PhotoGrid`: a photo with its caption under it, sized before it loads, and a grid of them two to a row. With `area`, the placeholder behind the photo is that area's block with its shape in the corner. They use React Native's own `Image` rather than `expo-image`, so they need no native module.
- `GroupRow` takes `image`: a 44-point photo in place of the badge. `null` keeps the photo's space as a placeholder, so rows stay in line.
- `Button` takes `loading`: a spinner in the button's text colour stands where the words were, the button keeps its size, takes no taps and is announced as busy.
- `Spinner` takes `tint`, and with Reduce Motion on is three still dots of the same size.
- `TextField` takes `ref` (the box itself, to move the keyboard to it), `autoFocus` and `returnKeyType`, and `keyboardType` also takes `'email-address'` and `'phone-pad'`.
- `Tile` takes `image`: a square photo across the tile's top with the title under it. A chosen tile keeps its ink outline and its tick. `null` keeps the photo's space as a placeholder.
- `GroupRow` takes `chevron`, to hide the arrow on a row whose tap adds something rather than opening a page, and `trailing`, a small control such as a button at the row's end in place of `value`, reached separately from the row.
- `useStacked()` and `STACK_SCALE`: true once the phone's text is 1.6 times the usual size, when things that sit side by side should stack.
- The `warning` icon.
- A written design language: a new [Design language](docs/design-language.md) page, and guides for [layout and density](docs/layout.md), [colour roles](docs/colour.md), [giving feedback](docs/giving-feedback.md), [data display](docs/data-display.md), [forms](docs/forms.md) and [empty states](docs/empty-states.md). Principles, wording, motion and accessibility gain do and don't examples in code.
- [Screen patterns](docs/screen-patterns.md): a list with add, a form sheet, a details page and a dashboard of figures, each as a whole screen file.
- Docs pages for figures and charts, the timeline, and people and days. Every component section now has a props table.
- The Claude skill names the new components and carries the design language's rules.
- [Design language](docs/design-language.md) gains "The essence": twelve numbered rules for what goes on a screen and how little, each with its reason, an example and a check a reviewer can make from a screenshot. And "What to cut, and what to keep": four questions that tell a feature from clutter, from the four cuts Trowel's owner put back.
- [Migrating an existing app](docs/migrating.md) opens with "Swapping components is not the redesign": start from the essence, rebuild one screen as the pattern and check it on both platforms, brief each screen, judge the cuts with the owner, and keep the app's own kit only for gaps. It also says how a light-only app sets its theme, and gains "Taking a new release" with what Chuckleberry should adopt from 0.3.0.
- [Screen patterns](docs/screen-patterns.md) gains five smaller patterns: a details page with a photo, a reorder mode with Up and Down in words, a start page before a step-through, a free-limit sheet, and a sheet opened from an action sheet.
- [Linting and testing](docs/linting-and-testing.md) gains "Checking on devices": both platforms after every shared change, screenshots of the viewport rather than the full page, and how to copy an unpublished charlie into an app in one step.
- [AI agents](docs/ai-agents.md) says how several agents build one app: a checked pattern screen, one brief, one lead on the devices.
- [Roadmap](docs/roadmap.md) adds the parts Trowel had to keep of its own: a photo viewer, a state-driven sheet that avoids the keyboard, a light-only option for `createTheme`, a photo with no caption, and a group label that is part italic.
- The Claude skill opens with the essence, so an agent decides what a screen holds before choosing components.

### Changed
- `PhotoTile`'s `title` is optional, for a photo whose page title already names it and whose caption is only a credit.
- `Chip` keeps its label on one line. Android measured a chip for one line and then wrapped its last word out of sight, so "This year" showed as "This".

- `StepList`: a step that wraps keeps its number beside its first line instead of centred on the whole step.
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
