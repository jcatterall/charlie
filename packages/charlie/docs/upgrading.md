# Upgrading

Move an app already on charlie to a newer version. The full list of changes is in the package's `CHANGELOG.md`.

| From | To | How long |
|---|---|---|
| 0.3.0 | [0.4.0](#from-030-to-040) | Nothing to change |
| 0.2.1 | [0.3.0](#from-021-to-030) | About an hour, then one look at each screen |

After every upgrade, run `npx charlie skill` so agents read the rules that match your version.

## From 0.3.0 to 0.4.0

Nothing was renamed or removed. Install it, then look for places to use what is new:

| Adopt | Why |
|---|---|
| [`Hint`](components/text-and-layout.md#hint) | The muted line under a control, in place of a `Text` you style yourself. |
| [`SettingRow`](components/lists.md#settingrow) | A setting's name beside its control. |
| [`AutoSaveField`](components/inputs.md#autosavefield) | A field that saves on its own, with no Save button. |
| [`Screen loading`](components/pages-and-sheets.md#screen) | A page or sheet drawn in its own colours until its content is read, so nothing jumps. |
| [Notes](components/notes.md) | A note editor that saves as you type. It needs two more packages and a new native build. |

## From 0.2.1 to 0.3.0

0.3.0 changes the base look and behaviour of charlie's controls, and adds many components. Most apps need about an hour: the steps below, then one look at each screen.

### 1. Install and set up

1. Update charlie and add the grid's library:

   ```bash
   npm install @jcatterall/charlie@0.3.0 \
     react-native-sortables@^1.10
   ```

   `react-native-sortables` draws `BlockGrid`. It is listed as an optional peer. But the main entry exports `BlockGrid`, so an app without it fails to bundle and its tests fail to run, even if it never shows a grid.

2. **Keep a `GestureHandlerRootView` at the root**, around everything else (see [Getting started](getting-started.md)). Swiping a toast away, swiping a row to remove it, and the card grid all need it. `ToastProvider` does not add one. Charlie also exports `GestureRoot`, the same view filling the screen.

3. **Mock the worklets library in Jest.** Charlie now loads `react-native-gesture-handler` and Reanimated as soon as it is imported. Add this to the setup file listed in `setupFiles`, next to gesture handler's own `jestSetup.js`:

   ```js
   // jest.setup.js
   jest.mock('react-native-worklets', () =>
     require('react-native-worklets/src/mock'),
   );
   ```

   Without it, any test that imports charlie fails on import. Using Reanimated's resolver instead (`"resolver": "react-native-reanimated/jest/resolver"`), as charlie's own tests do, also works. Add `react-native-sortables` to `transformIgnorePatterns` if a test renders the grid.

### 2. Change the props that changed

| Component | In 0.2.1 | In 0.3.0 | What to do |
|---|---|---|---|
| `Stepper` | `label` optional | **`label` required** | Give every `Stepper` a few words naming what it sets: `label="Water"`. Its buttons then read "Water, less" and "Water, more", and its figure "Water 250 ml". To say what one tap does instead, pass `less` and `more`: `less="50 ml less"`. |
| `StepperRow` | Buttons read "Less left" | Buttons read "Left, less" | Nothing, unless a test finds the buttons by name. |
| `SwitchRow` | A row inside a `ListGroup` | A filled row on its own, with its own drawn switch | Take every `SwitchRow` out of its `ListGroup`. Stack several with `Stack`. |
| `SheetHeader` | `title` required | `title` optional | Nothing. Without a title, it shows only its close button. |
| `GroupRow`, `ListRow`, `Header` | `GroupRow`'s `title` and `subtitle`, `ListRow`'s `label` and `Header`'s `subtitle` take a string | They take `RichText`: a string or runs | Nothing; strings work as before. `Header`'s `title` is still a string. |
| `ChoiceList` | Options are `[value, label]` | Options may be `[value, label, detail]` | Nothing; the third item is optional. |
| `TextField` | `keyboardType` is `default`, `decimal-pad` or `number-pad` | Also `email-address` and `phone-pad` | Nothing. |

No component or prop was removed or renamed. The `Neutrals` type gains `placeholder`, `outline`, `bar` and `onBar`, so **`createTheme` now refuses an area with one of those names.** Rename the area if so.

```tsx
// 0.2.1
<ListGroup>
  <SwitchRow label="Reminders" value={on} onChange={setOn} />
</ListGroup>
<Stepper
  value={String(ml)}
  unit="ml"
  onMinus={less}
  onPlus={more}
/>

// 0.3.0
<SwitchRow label="Reminders" value={on} onChange={setOn} />
<Stepper
  value={String(ml)}
  unit="ml"
  label="Water"
  onMinus={less}
  onPlus={more}
/>
```

### 3. Check names that may clash

0.3.0 adds these names to the main entry. An app with its own component, helper or type of the same name can clash with them:

- **Components**: `ActionSheet`, `Avatar`, `AvatarStack`, `BarChart`, `BlockCard`, `BlockGrid`, `ChartLegend`, `Disclosure`, `DockSpace`, `EditBar`, `FigureCard`, `GestureRoot`, `MenuTile`, `Meter`, `MiniBars`, `MoreButton`, `Notice`, `PhotoGrid`, `PhotoTile`, `RangeBar`, `SearchField`, `SplitBar`, `Timeline`, `TimelineItem`, `TimelineNow`, `UnderSheet`, `UnderSheetHidden`, `WeekStrip`.
- **Hooks and functions**: `announce`, `initials`, `italicStyle`, `plainText`, `spokenActions`, `switchLook`, `useChosen`, `useFieldRef`, `useLife`, `useOneLine`, `useSayChange`, `useScreenReader`, `useSpokenTitle`, `useStacked`, and the grid's `addCard`, `dropIndex`, `hiddenCards`, `moveCard`, `orderCards`, `packCards`, `parseCards`, `removeCard`, `resizeCard`, `resizeTarget`, `rowPartners`.
- **Constants and types**: `CARD_H`, `STACK_SCALE`, `Bar`, `BarSegment`, `CardAction`, `CardRect`, `CardSize`, `Direction`, `FieldHandle`, `GridCard`, `GridHandle`, `GridItem`, `LegendItem`, `NoticeTone`, `Person`, `RangeSpan`, `RangeTick`, `RichText`, `SheetAction`, `SplitPart`, `SpokenAction`, `StepNames`, `StripDay`, `TextRun`, `TimelineKind`.

What happens on a clash:

- A file that imports one of these straight from charlie gets charlie's, not the app's.
- An app file that has `export * from '@jcatterall/charlie'` beside another `export *` with the same name fails the type check with TS2308 ("has already exported a member named 'Timeline'").

So **re-export charlie by name, never with `export *`**. The list then says exactly what the app uses, and a new charlie release can never change what a name means in the app.

#### Worked example: an app that keeps its own `Timeline`

Say an app has its own `Timeline` and `TimelineItem`, because its rows draw an icon on the rail and charlie's do not. Its UI package re-exported all of charlie:

```ts
// packages/ui/src/index.ts, before
export * from '@jcatterall/charlie';
// Its own Timeline and TimelineItem.
export * from './timeline';
```

On 0.3.0 the type check fails with TS2308 for `Timeline` and `TimelineItem`, because both lines now export them. Re-export charlie by name, and keep the app's own:

```ts
// packages/ui/src/index.ts, after
export {
  Block,
  BlockTitle,
  Button,
  Card,
  Chip,
  ChipGroup,
  GroupRow,
  Header,
  ListGroup,
  ListRow,
  Screen,
  Section,
  SheetArea,
  OnBlock,
  Stack,
  Stepper,
  Text,
  TextField,
  ThemeProvider,
  ToastProvider,
  useColors,
  useToast,
  type Area,
} from '@jcatterall/charlie';
export { Timeline, TimelineItem } from './timeline';
```

Then:

1. Search the app for files that import `Timeline`, `TimelineItem` or `TimelineNow` straight from `@jcatterall/charlie`. Point them at the UI package, so every screen draws the same timeline.
2. Do the same for any other name in the lists above that the app has its own version of.
3. Run the type check. A name a screen uses that the list leaves out now fails to import, which is how you find it. Add it to the list.
4. Later, if charlie's `Timeline` gains what the app needed, swap the app's for charlie's on its own branch and compare screenshots.

### 4. Look at every screen

The controls look and behave differently in 0.3.0. Look at each screen once in light and dark, and with VoiceOver or TalkBack:

- **Edges**: chips, fields, option tiles and switch tracks that are not chosen have the darker `outline` edge. A field's placeholder is the `placeholder` colour.
- **The chosen look**: a chosen chip, segment or day is `primary` on a page. On a sheet with an area, it is the area's block colour with an ink outline.
- **Rows with no action** (`ListRow`, `GroupRow`, `Block`, `IconLine`, `WarningBanner` without `onPress`) are one plain screen-reader stop, read as a sentence, not a disabled button. A test that found one by the role `button` must now find it by its text.
- **The toast** is the `bar` colour with `onBar` text. It can be swiped away, and is announced when it appears. With a screen reader on, a toast with a button stays until the button is used.
- **The keyboard**: `Screen` handles it itself. Remove any `KeyboardAvoidingView` or keyboard padding the app added around a `Screen`. A pinned footer now stays above the keyboard on its own.
- **The dark `primary`** is a dimmer cream.
- **A theme with its own mark colours** may fail `checkThemeContrast`, which now checks each mark against the page, cards and quiet fills (3:1). Darken the mark in light mode, or lighten it in dark mode, until the test passes.

### 5. Adopt what is new

A release often adds things an app can use in place of its own code. Look for places to use these:

| Adopt | Why |
|---|---|
| `shapeSvg`, `widgetPalette` and `widgetFonts` from `@jcatterall/charlie/widgets` | A widget that keeps its own copies of shapes and colours must be changed by hand whenever one changes. An app's own shapes go in `shapeSvg`'s `own`. |
| Italic runs (`RichText`) | A botanical or book name inside a row's title, with no second component. Works in `GroupRow`, `ListRow` and `Header`'s subtitle. |
| `Button loading` | The button holds its own spinner and keeps its size while its action runs, in place of hiding the button and showing a `Spinner`. |
| `SearchField`, with `autoFocus` | A sheet whose only job is to find one thing opens with the keyboard up. |
| `TextField` `ref`, `autoFocus` and `returnKeyType` | "Next" on the keyboard moves to the following field, in any form with two fields in a row. |
| `GroupRow` `image`, `chevron` and `trailing`; `Tile` `image` | A photo in a row; a row whose tap adds something, with no arrow; a small button at a row's end. |
| `PhotoTile`, `PhotoGrid`, `Disclosure`, `ActionSheet`, `Notice` | General parts, in place of writing your own the next time one is needed. |
| `BlockGrid`, `BlockCard`, `EditBar` and `@jcatterall/charlie/grid` | A home grid of cards people arrange, in place of an app's own. In development, `react-native-sortables` logs a "Dependencies should only be used on the web" warning; hide that one line with `LogBox.ignoreLogs`. |
| `MiniBars` | A week of small bars on a full-width card, where a figure alone says less. |
| The twelve rules of [the essence](design-language.md#the-essence) | Check each tab page against them. A common fault is two pill buttons beside a title, such as "Edit" and "Add"; rule 2 makes that one pill and a "More" button. |
