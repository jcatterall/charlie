# Changelog

All notable changes to `@jcatterall/charlie` are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [semantic versioning](https://semver.org/):

- **Major** (2.0.0): a change that can break an app, such as a renamed prop, a removed component or a token whose meaning changed.
- **Minor** (1.1.0): something new that breaks nothing, such as a component, a prop, a swatch or a shape.
- **Patch** (1.0.1): a fix that changes no API, such as a contrast or spacing correction.

While the version is 0.x, a minor release may break things; each break is listed under **Changed** with what to do.

## [Unreleased]

Chuckleberry's current controls become charlie's base look and behaviour (the owner's call, 11 Dec 2026).

### Added

- Neutrals `placeholder` (an empty optional field's name, 4.5:1 on a card), `outline` (the edge of a control not chosen, 3:1 on a card and the page), and `bar` / `onBar` (a bar floating over the page), with the text tone `onBar`. `checkThemeContrast` checks all three.
- Swatches `sage`, `honey`, `berry` and `teal`.
- `Button icon`: a symbol before the label, never read aloud.
- `Icon` names `alert` and `timeline`. `play`, `pause` and `stop` are drawn solid from plain shapes, the same on both phones.
- `useChosen()`, the one chosen look of a chip or segment, for a control of your own.
- `Chip accessibilityLabel`, for a chip whose word is ambiguous alone.
- `useStacked()`, `useOneLine()` and `STACK_SCALE`: at 1.6 times the text size, `Segmented` stacks its segments and a card's line wraps rather than shrinking.
- `Stepper` and `StepperRow` take `less` and `more`, what one tap on each button does, and announce the new figure after each press.
- `StepButton amount`, drawn after the sign in a pill of one width.
- `TextField`: `next` and `ref` (from `useFieldRef()`) hand the keyboard on; `autoFocus`; `kind="otherName"` for someone else's name, never filled in or autocorrected.
- `announce(text)` and `useSayChange(text)`, which say an outcome through VoiceOver or TalkBack.
- `switchLook(color, value)`, the colours of `SwitchRow`'s drawn switch.
- `DockSpace`, told a page's docked bar height while it shows, so the app can draw a toast above the bar.
- `UnderSheet` and `UnderSheetHidden`: while a sheet is open, every `Screen` under it (and the tab bar on Android) is hidden from screen readers.
- `useSpokenTitle()`, a ref for a sheet's title that moves a screen reader to it once the sheet has opened. `SheetHeader` and `ChoiceSheet` use it.
- `SheetHeader` without a `title` shows only its close button.
- `shape="dot"`: a plain dot for a thing with no picture of its own, such as an activity with no icon. A `Block` with it leaves its corner empty.
- `Block actions` and `spokenActions(actions)`: jobs a screen reader offers on a block, for a button inside it or its long press. Type `SpokenAction`.
- `ChoiceList`: an option's third item is a muted line under its label, and `mark="tick"` draws no circles and a tick at the end of the chosen row, for rows whose second line is a status.
- `EmptyState art="play"` (things people make for themselves), and `shapes`, the three pictures the `day`, `move` and `play` drawings show.
- `ToastBar onDismiss`: the bar can be swiped away, down or to either side, and offers Dismiss to a screen reader and VoiceOver's two-finger scrub. A swipe never presses a button. With Reduce Motion on it leaves and returns with no animation.
- `ToastProvider held`, which stops a toast's time while something covers it. `useLife(id, lifeMs, held, onEnd)` and `useScreenReader()`, the clock and the screen-reader check the provider uses.

### Changed

- **`Stepper` needs a `label`.** Its buttons read "Water, less" and "Water, more" (or `less` and `more`), and its figure "Water 250 ml". Add a few words naming what it sets to every `Stepper`.
- `StepperRow`'s buttons read "Left, less" rather than "Less left".
- The dark `primary` is a dimmer cream, `#CFC8BA`, so a wide main button does not glare at night.
- `SwitchRow` is a filled row on its own (no longer inside a `ListGroup`) and draws its own switch, the same on both phones: off is a pale track with an `outline` edge, on is `primary`. Take a `SwitchRow` out of any `ListGroup` it sits in.
- `Segmented`: the chosen segment takes the chosen look, so on a sheet with an area it fills with the area's colour and an ink outline. Each segment is tapped across the track's full 48 points.
- A `Chip` or `TextField` that is not chosen has an `outline` edge, and a field's placeholder is the `placeholder` colour; both were too faint before.
- `TextField`: the return key says "done", "go" or "next"; a field with a unit is one screen-reader stop named with its unit ("Weight, kg"), and the whole box opens the keyboard; a note gets a Done bar on iPhone.
- `FormError` has an alert icon and is announced on iPhone too.
- A scrolling `ChipGroup` is as tall as a chip's tap area, so its edge cuts no touch off.
- `Chevron` uses Material's `keyboard_arrow_up` and `keyboard_arrow_down` on Android and the web.
- `Screen` handles the keyboard itself on both phones: the page is padded by what the keyboard covers, so a pinned footer rides above it and a focused field is scrolled into view with room for the button under it. Dragging the page, or a tap on the empty part of a pinned header or footer, closes the keyboard. The page's scroll view no longer sets `automaticallyAdjustKeyboardInsets`.
- `Screen` lifts a pinned `footer` above `BottomOverlay`, and on a pushed page clears the home indicator under it; a page with no tab bar scrolls clear of the overlay and the home indicator.
- `ChoiceSheet` closes the keyboard as it opens and cancels on VoiceOver's two-finger scrub. Its dimmed backdrop is no longer a screen-reader stop named "Cancel"; a tap on it still cancels.
- `Header`'s title grows to twice its size at most. `Section`'s heading is ink rather than muted, a step stronger than a field label.
- `WarningBanner` without `onPress` is a plain alert, not a disabled button.
- `ListRow` and `GroupRow` with no `onPress` are one plain stop read as a sentence ("Longest gap, 3h, Tue, 00:53"), not a disabled button. A `GroupRow` that opens something is named by its title, detail and value unless given a `label`.
- A `GroupRow` with `onRemove` and no `onPress` shows a red "Remove" button at its end, so the swipe is never the only way.
- At the largest text sizes `ListRow` puts its value under its label.
- **`ToastBar` needs a `GestureHandlerRootView` above it when given `onDismiss`, as `ToastProvider` gives it**, which the getting-started guide already sets up. Tests that import charlie need `jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'))`, because the gesture library is now loaded with the package.
- The toast is the `bar` colour with `onBar` text and a faint edge, rather than `primary`. It is announced when it appears ("Entry saved. Undo available"), queued after what the screen reader is saying, rather than as a live region, and its message offers each button as an action.
- `ToastProvider`: a toast stays as long as the phone's own setting asks when that is longer (Android's "Time to take action"). With a screen reader on, a toast with a button stays until it is used, dismissed or replaced, rather than three times as long, and shows no countdown.
- `ChoiceList`: the empty ring is the `outline` colour, and a row has no `accessibilityLabel` of its own, so a screen reader reads its detail line too.
- `Tile` is read with its second line ("Morning, 06:00"), and a choice not chosen has an `outline` edge.
- `IconLine` that goes nowhere is one plain stop rather than a disabled button, which a screen reader called "dimmed".
- `Fact inline` starts at the left and wraps at the largest text sizes, rather than shrinking out of sight.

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
