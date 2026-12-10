# Roadmap

Components that apps are likely to need and charlie does not have yet. Each will follow the same rules: built from tokens, tested for touch size and labels, a still version for Reduce Motion, and a docs page.

If an app needs one of these now, build it in charlie rather than in the app.

## Next

| Component | What it is for | Notes |
|---|---|---|
| `DateTimeField`, `DateRow` | Choosing a date or time; "Now" until changed | Needs `@react-native-community/datetimepicker`, as an optional peer |
| `PhotoTile`, `PhotoGrid` | A photo with a caption; a grid of them | `expo-image` as an optional peer; a `Block` shape behind while loading |

## Later

| Component | What it is for |
|---|---|
| `ProgressTrack` | Stages of something, such as seed to harvest, with words for each stage |
| `ProgressRing` | A figure against a goal the person set, as a ring. An arc cannot be drawn well from plain views, so it waits for a way that needs no SVG library; `Meter` does the job as a bar |
| `MonthGrid` | A month view, to go with `WeekStrip` |
| `ClockChart`, `LineChart` | A typical day by hour; a measure over time. A line needs a way to draw without an SVG library |
| `DayTable` | Several figures a day in aligned columns, each row read as one sentence |
| `ReorderList` | Rearranging rows by dragging, with buttons for screen readers |
| `StepFlow` | A short step-by-step setup with a progress line |
| `ProviderButton` | "Continue with Apple" and "Continue with Google", drawn to each company's rules |
| `CodeDisplay` | A code someone else will type, read aloud one character at a time |
| `BottomBar` | A bar for something running, kept above the tab bar |

## Added in 0.3.0

`SearchField`, `Disclosure`, `ActionSheet`, `Notice`, `FigureCard`, `Meter`, `SplitBar`, `BarChart`, `ChartLegend`, `RangeBar`, `Timeline`, `Avatar`, `AvatarStack` and `WeekStrip`.

## Ideas, not planned

- Shapes that turn once after a save.
- A pressed block or button scaling to 0.97, in place of fading.
- A header colour that changes with the time of day.
