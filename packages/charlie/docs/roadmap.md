# Roadmap

Components that apps are likely to need and charlie does not have yet. Each will follow the same rules: built from tokens, tested for touch size and labels, a still version for Reduce Motion, and a docs page.

If an app needs one of these now, build it in charlie rather than in the app.

## Next

| Component | What it is for | Notes |
|---|---|---|
| `SearchField` | Filtering a list as you type | A `TextField kind="search"` with a search icon and a clear button |
| `DateTimeField`, `DateRow` | Choosing a date or time; "Now" until changed | Needs `@react-native-community/datetimepicker`, as an optional peer |
| `DisclosureRow`, `Disclosure` | A row that opens more detail in place | Announced as expanded or collapsed |
| `PhotoTile`, `PhotoGrid` | A photo with a caption; a grid of them | `expo-image` as an optional peer; a `Block` shape behind while loading |
| `ActionSheet` | A list of actions from a "More" button | Built on `ChoiceSheet` |

## Later

| Component | What it is for |
|---|---|
| `ProgressTrack` | Stages of something, such as seed to harvest, with words for each stage |
| `ProgressRing` | A figure against a goal the person set |
| `WeekStrip`, `MonthGrid` | A calendar strip or month view |
| `Timeline`, `TimelineItem` | A day's events in order |
| `BarChart`, `ClockChart` | Figures over time, on a plain card, with a spoken sentence per bar |
| `Avatar`, `AvatarStack` | People sharing a space, with names, never faces alone |
| `ReorderList` | Rearranging rows by dragging, with buttons for screen readers |
| `StepFlow` | A short step-by-step setup with a progress line |
| `ProviderButton` | "Continue with Apple" and "Continue with Google", drawn to each company's rules |
| `CodeDisplay` | A code someone else will type, read aloud one character at a time |
| `BottomBar` | A bar for something running, kept above the tab bar |

## Ideas, not planned

- Shapes that turn once after a save.
- A pressed block or button scaling to 0.97, in place of fading.
- A header colour that changes with the time of day.
