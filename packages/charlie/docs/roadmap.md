# Roadmap

This page lists components that apps are likely to need and charlie does not have yet. Each will follow the same rules as the rest: built from tokens, tested for touch size and labels, with a still version for Reduce Motion, and with a docs page.

If an app needs one of these now, build it in charlie rather than in the app.

## Next

| Component | What it is for | Notes |
|---|---|---|
| `DateTimeField`, `DateRow` | Choosing a date or time, showing "Now" until changed. `DateRow` is a row that opens a calendar in place. | Needs `@react-native-community/datetimepicker`, as an optional peer. Apps write their own today. |
| `PhotoViewer` | One photo full screen, with pinch to zoom, its credit and a close button. | Opened from a `PhotoTile` or a row's `image`. Apps write their own today. |
| A sheet driven by state | A sheet opened by `open` and `onOpenChange` rather than by a route. It is as tall as its content, moves above the keyboard, and asks "Discard changes?" when closed with something typed. | `Screen sheet` is a route today. Apps write their own, with a fit-to-content height, a flag for unsaved changes and a pinned main button. |
| `createTheme({ schemes: ['light'] })` | An app with no dark mode says so, and the contrast check and `ThemeProvider` leave the dark scheme alone. | Today such an app passes its light colours as its dark ones, to quiet the warnings (see [Migrating](migrating.md)). |

## Later

| Component | What it is for |
|---|---|
| `ProgressTrack` | The stages of something, such as seed to harvest, with words for each stage. |
| `ProgressRing` | A figure against a goal the person set, as a ring. An arc cannot be drawn well from plain views, so it waits for a way that needs no SVG library. `Meter` does the same job as a bar. |
| `MonthGrid` | A month view, to go with `WeekStrip`. |
| `ClockChart`, `LineChart` | A typical day by hour; a measure over time. A line also needs a way to draw without an SVG library. |
| `DayTable` | Several figures a day in aligned columns, each row read aloud as one sentence. |
| `ReorderList` | Moving rows by dragging, with "Move earlier" and "Move later" actions for screen readers, as `BlockGrid` has for cards. |
| `StepFlow` | A short step-by-step setup with a progress line. |
| `ProviderButton` | "Continue with Apple" and "Continue with Google", drawn to each company's rules. |
| A group label that is part italic | A `Section` title or `Tag` that takes `RichText` runs, for a plant family or a book's title in a heading. Rows, tiles and `Header`'s subtitle take runs already. |
| `CodeDisplay` | A code someone else will type, read aloud one character at a time. |
| `BottomBar` | A bar for something running, such as a timer, kept above the tab bar. |

## Added in 0.5.0

`EmptyState picture`, `EditBar onReset`, `AutoSaveField required`, `ClearOfToast`, `PageTop`, `useKeyboardHeight`, `useOneTap`, `useSwapGuard`, `DoubleTapShield`, `PageInFront`, `useGivesWay`, `SlideUp`, `usePress`, `useStill`, `useStillRows`, `Reveal`, `Breathing` and `Highlight`.

## Added in 0.4.0

`Hint`, `SettingRow`, `AutoSaveField`, `Screen loading`, `NoteRow`, and the note editor in `@jcatterall/charlie/notes`. See the package's `CHANGELOG.md`.

## Added in 0.3.0

`SearchField`, `Disclosure`, `ActionSheet`, `Notice`, `FigureCard`, `Meter`, `SplitBar`, `BarChart`, `ChartLegend`, `MiniBars`, `RangeBar`, `Timeline`, `Avatar`, `AvatarStack`, `WeekStrip`, `MoreButton`, `MenuTile` and `RichText`.

The card grid: `BlockGrid`, `BlockCard`, `EditBar` and `GestureRoot`, with its rules as plain functions in `@jcatterall/charlie/grid`. And `@jcatterall/charlie/widgets`, the plain values a home-screen widget needs.

`PhotoTile` and `PhotoGrid`: a photo with its caption under it, and a grid of them. They were planned on `expo-image`, but use React Native's own `Image`, so they need no native module. An area's block and shape show behind the photo while it loads. `title` is optional, so a photo at the top of a page can carry only its credit, or no caption at all.

## Ideas, not planned

- Shapes that turn once after a save.
- A header colour that changes with the time of day.

## Where candidates come from

Most rows above were found the same way. An app moved onto charlie, and the parts of its own kit it could not delete were the parts charlie lacked. The date row, the photo viewer, the state-driven sheet and the sign-in buttons were found this way in December 2026. After moving any app, list what is left of its own kit and add it here (see [Migrating an existing app](migrating.md)).
