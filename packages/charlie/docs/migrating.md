# Migrating an existing app

This guide moves an app that has its own UI components onto charlie, one screen at a time, with no big switch-over.

It has four parts:

1. **The redesign**: how to make the app look and feel like a charlie app. This matters most.
2. **The mechanics**: how to swap the components.
3. **Upgrading from 0.2.1 to 0.3.0**, for an app already on charlie.
4. **Taking a new release**: what to adopt from each release.

## Swapping components is not the redesign

An app can install charlie, replace its cards with charlie's `Card`, and pass every check, yet look exactly as it did before: the same thin rows, the same lines of explanation, the same banners. That is a component swap, not a redesign. The redesign comes from rebuilding each screen from [the essence](design-language.md), and that often cuts many things from each screen.

So **judge a migration by counting what is on each screen, not by counting imports.** A screen is done when it passes the twelve rules of the essence, not when it stops importing `View`.

Work in this order.

### 1. Start from the essence, on paper

Before touching code, write one page in the app's own repository. A decision record is a good place. It holds:

- **The essence in the app's terms.** Run an app that already follows it on a simulator, and look at each screen. Then say what the twelve rules mean here: which few blocks each tab opens on, what the one list is, what the one action is.
- **The app's areas**, each with its shape: the kinds of thing the app shows. A garden app might have `water`, `sow`, `prune` and `garden`.
- **A table of screens**: for each, what it shows from top to bottom, in one line.
- **What is cut, moved or folded away**, each by name. See [what to cut, and what to keep](design-language.md).

Take screenshots of every screen on both platforms before starting. They are the "before" set the app's owner will judge against.

### 2. Rebuild one screen as the pattern

Pick the app's most used screen, not its simplest. It has the most to cut, and every other screen will copy it. For a garden app, that might be the week page and its job row.

Rebuild it completely from charlie's components, following the essence. Look at it on an iPhone simulator and an Android emulator, and fix it until it is right on both, before any other screen starts. The builders of the other screens then copy its layout, its imports and its wording.

A pattern checked on one platform is not finished. Android wraps text sooner and draws the tab bar differently, and a fault copied to twenty screens needs twenty fixes.

### 3. Brief each screen

The other screens can then be built side by side, by people or agents, each from the same written brief. A brief that works has these parts, in this order:

1. **Read first**: the decision record, the app's rules, charlie's skill and `screen-patterns.md`, then the pattern screen's files by path.
2. **The essence in one paragraph**, so nobody builds before reading it.
3. **How to build**: which charlie components to use and the app's area names. No `StyleSheet`, `style`, colours or React Native primitives in a rewritten file. Which of the app's own parts are still allowed, by name, and why.
4. **What must still work**: the behaviour that matters (Undo, offline saving, links into the app), and the features the owner has said to keep.
5. **Whose files are whose.** Each builder owns its screens' files. A shared file gets the smallest change, and the report says so.
6. **How to check, and what not to touch**: the type check; who runs the simulators; never stop a server someone else is using.
7. **What to report**, in under 300 words: files rewritten and deleted, what was cut or folded away, anything charlie lacked, and what was not checked.

Give the web version the same brief, with the phone's screens as its spec. The phone decides what each screen shows and in what order, and the web matches it screen for screen.

### 4. Judge the cuts with the owner

Show the owner the before and after screenshots of every screen side by side, with the list of cuts. Expect some cuts to come back. Put them back smaller than they were, and record both lists. How to tell a feature from clutter beforehand is in [the design language](design-language.md).

### 5. Keep the app's own kit only for gaps

Once the screens are rebuilt, most of the app's old UI kit has no importers. Delete what is unused. Keep a part only where charlie has nothing for the job.

Then list what is left. **Each part that is left is a candidate for charlie**: add it there with a test and a docs page, so the next app does not write it again. Parts found this way include a row that picks a date, a full-screen photo viewer, a sheet that moves above the keyboard and asks before throwing away changes, and sign-in buttons for Apple and Google. All four are on the [roadmap](roadmap.md). A part that only one app could ever want stays in the app, built from charlie's tokens and `useColors()`.

**Don't** keep a second way of drawing something charlie already draws, "for now". For example, an app kept a context that told its old rows when a name was botanical. Once charlie's rows took italic runs, the context did nothing, yet every screen still set it. Work out the look from the data where it is used, and delete the helper that stood in for it.

## The mechanics

### Install side by side

Install charlie next to the app's current UI code. Nothing changes yet. Wrap the app in `ThemeProvider` with a theme whose areas match the app's existing kinds of thing and colours, so the two systems agree.

If the app's colours differ from Soft Blocks, put them in the theme's `brand`, and copy each area's existing block and mark colours. Run `checkThemeContrast` on the theme. A failure there was already a failure in the app.

**An app with no dark mode** still has to give `createTheme` a dark scheme, because the contrast check reads both. Until `createTheme` can be told the app is light only (see the [roadmap](roadmap.md)), pass the light colours as the dark ones and force the light scheme. The check is then quiet, and the dark colours are never shown:

```tsx
import { createTheme, lightNeutrals } from '@jcatterall/charlie';

export const theme = createTheme({
  areas,                                             // each area's `dark` left out, or the same as its `light`
  brand: { light: brand, dark: { ...lightNeutrals, ...brand } },
});

<ThemeProvider theme={theme} scheme="light">{children}</ThemeProvider>
```

### Map the components

Make a table of the app's components and the charlie component that replaces each. Where the props differ, write a thin adapter in the app for now, and delete it once no screen uses it.

| Common app component | Charlie |
|---|---|
| A themed text | `Text` with `variant` and `tone` |
| A pill or rounded button | `Button` with `kind` |
| A coloured summary card | `Block` with `area` |
| A grouped list | `ListGroup` with `GroupRow` or `ListRow` |
| A page wrapper with safe areas | `Screen` |
| A confirm dialog | `useConfirm` for deletes; a toast with Undo for everything else |

#### Share charlie's contexts with the old components

Some charlie components pass information down through React context. An old component the app keeps for now may need the same information. If the app keeps its own copy of such a context, the old and new components stop sharing it. Nothing fails: the compiler is happy, and the screen just looks or behaves slightly wrong. Re-export charlie's context instead of keeping your own:

| Context | Set by | What breaks with two copies |
|---|---|---|
| `SheetArea` | `Screen area` | Controls inside a form, such as a running timer, lose the form's area colour. |
| `OnBlock` | `Block` | Secondary text inside a block takes the page's colour, not the one made for blocks. |
| `BottomOverlay` | The app, around its pages | Pages stop leaving room for a bar floating over the bottom, so the last card hides under it. |
| `ScrollRefContext` | `Screen` | A card dragged near the edge no longer scrolls the page. |
| `DockSpace` | The app, around its pages | A toast no longer moves above a page's docked bar, and covers its Done button. |
| `UnderSheet` | The app, while a sheet is open | Pages under the sheet stay reachable by a screen reader. |
| `DoubleTapShield` | The app, round everything | The second tap of a double tap that closes a question presses what is under it. |
| `PageInFront` | The app, round each page | A question stays up when another page opens over its own, and on iPhone the page beneath can then take no taps. |

```ts
// The app's old tokens file
export { OnBlock, SheetArea } from '@jcatterall/charlie';
```

The same goes for a colour lookup that compares palette objects (`color === dark`): keep handing it the same objects.

### Move screens one at a time

1. Start with the pattern screen from step 2 above, then the screens that copy it.
2. Rebuild the screen from the essence. Decide its blocks, its one list and its one action first. Then replace every primitive, style and hand-written colour with charlie components.
3. Turn on the screens lint config for that file, then for its folder.
4. Compare the screen before and after, in light and dark, at the largest text size, and with Reduce Motion on. Screenshots side by side catch what tests cannot.
5. When a screen needs a look charlie lacks, add it to charlie with a test, release, and update the app.

### Remove the old UI code

Once no screen imports the old components, delete them. Turn on the lint config for every screen folder.

### Move the design rules

Replace the general parts of the app's design skill or guidelines with `npx charlie skill`. Keep only the app's own rules in its own file (see [AI agents](ai-agents.md)).

## Upgrading from 0.2.1 to 0.3.0

0.3.0 changes the base look and behaviour of charlie's controls, and adds many components. Most apps need about an hour: the steps below, then one look at each screen. The full list of changes is in the package's `CHANGELOG.md`.

### 1. Install and set up

1. Update charlie and add the grid's library:

   ```bash
   npm install @jcatterall/charlie@0.3.0 react-native-sortables@^1.10
   ```

   `react-native-sortables` draws `BlockGrid`. It is listed as an optional peer. But the main entry exports `BlockGrid`, so an app without it fails to bundle and its tests fail to run, even if it never shows a grid.

2. **Keep a `GestureHandlerRootView` at the root**, around everything else (see [Getting started](getting-started.md)). Swiping a toast away, swiping a row to remove it, and the card grid all need it. `ToastProvider` does not add one. Charlie also exports `GestureRoot`, the same view filling the screen.

3. **Mock the worklets library in Jest.** Charlie now loads `react-native-gesture-handler` and Reanimated as soon as it is imported. Add this to the setup file listed in `setupFiles`, next to gesture handler's own `jestSetup.js`:

   ```js
   // jest.setup.js
   jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'));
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
<Stepper value={String(ml)} unit="ml" onMinus={less} onPlus={more} />

// 0.3.0
<SwitchRow label="Reminders" value={on} onChange={setOn} />
<Stepper value={String(ml)} unit="ml" label="Water" onMinus={less} onPlus={more} />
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
export * from './timeline';   // its own Timeline and TimelineItem
```

On 0.3.0 the type check fails with TS2308 for `Timeline` and `TimelineItem`, because both lines now export them. Re-export charlie by name, and keep the app's own:

```ts
// packages/ui/src/index.ts, after
export {
  Block, BlockTitle, Button, Card, Chip, ChipGroup, GroupRow, Header, ListGroup, ListRow, Screen, Section,
  SheetArea, OnBlock, Stack, Stepper, Text, TextField, ThemeProvider, ToastProvider, useColors, useToast,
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

Then run `npx charlie skill` again, so agents read the 0.3.0 rules.

## Taking a new release

Beyond what `CHANGELOG.md` lists as changed, a release often adds things an app can adopt in place of its own code. This section lists them for each release.

### 0.3.0

For an app on 0.2, follow "Upgrading from 0.2.1 to 0.3.0" above first. Then look for places to use these:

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
| The twelve rules of [the essence](design-language.md) | Check each tab page against them. A common fault is two pill buttons beside a title, such as "Edit" and "Add"; rule 2 makes that one pill and a "More" button. |
