# Home-screen widgets

Put a block from your app on the home screen: same colour, same corner shape, same words.

## The values charlie gives widgets

A widget is drawn outside the app, where charlie's components, hooks and theme cannot go:

- **iPhone**: SwiftUI, through `expo-widgets`.
- **Android**: RemoteViews, through `react-native-android-widget`.

So `@jcatterall/charlie/widgets` gives you plain values, and imports nothing from React Native at run time:

| Export | What it is |
|---|---|
| `widgetPalette(theme, scheme?)` | The theme's colours as hex: the neutrals, and each area's `block`, `mark`, `corner` and `shape` name. `corner` is the deeper colour of the large corner shape, as `Block` draws it. |
| `SHAPE_PATHS` | The eight built-in shapes as SVG paths in a 48 by 48 box, matching the PNGs. |
| `shapeSvg(shape, colour, { own, turn })` | A shape as a one-colour SVG, for Android's `SvgWidget`. `own` takes your own shapes, from the JSON file `npx charlie marks` draws their PNGs from. `turn` rotates it about its middle, in degrees. |
| `widgetFonts(theme)` | The font file names Android's `fontFamily` takes: `display`, `text` and `textBold`. |
| `withAlpha(hex, opacity)` | A colour with an alpha byte, for a view that cannot set its own opacity. |
| `WidgetPalette`, `WidgetArea` | The types `widgetPalette` returns. The palette has `bg`, `surface`, `fill`, `line`, `ink`, `muted`, `onBlockMuted`, `primary`, `onPrimary`, `accent`, `ok`, `okButton`, `onOkButton` and `areas`. An area's `shape` is empty when the theme gave a picture rather than a name. |
| `ShapePaths` | The type of `own`: each shape name with one path, or a list of paths drawn together. |

- `widgetPalette` gives the light colours unless you pass `scheme`. Store both in the widget's props, and pick by the phone's scheme.
- `shapeSvg` draws a pebble for a name it does not know, as `Mark` does.

```ts
import {
  widgetPalette,
  widgetFonts,
} from '@jcatterall/charlie/widgets';
import { theme } from '../theme';

const props = {
  palette: {
    light: widgetPalette(theme),
    dark: widgetPalette(theme, 'dark'),
  },
  fonts: widgetFonts(theme),
  title: 'To do',
  figure: '4 jobs',
  line: 'Prune the roses',
};
```

## What a widget shows

**One block per thing, as the app draws it.** The area's colour, a small title with its shape, one big figure and one muted line: "To do", "4 jobs", then the next job. The shape sits large in the bottom-right corner, cut off by the edge. The figure leads, because a widget is read from across a room.

**The app's own words**, worked out by the same function. If the app says "4 jobs", so does the widget, not "4 jobs to do".

**One fixed area colour.** Use the area of the block the widget stands for, and never change it: not for the next item's kind, the season or a state.

- A fixed colour is easy to find. A new one suggests something changed.
- In a list, a job's kind shows only as a small shape beside it, in muted ink.
- A widget made of several cards keeps each card's area colour, with the same cards in the same order every time.

**What never goes in a widget:**

- Anything that needs reading: a sentence of explanation, a chart, a tip.
- A figure it cannot keep true without the app. The system decides when to redraw, so a guess goes stale.
- A score, a streak or a nag. A finished list says "All done" and when the next thing starts.
- Emoji, exclamation marks, or colour as the only signal. Every state has a word: "Done", "All done".
- Gradients, glass, photos or brand marks that the app's blocks do not have.

## Layout by size

| Size | iPhone | Android | What it holds |
|---|---|---|---|
| Small | `systemSmall`, about 170 points square | Under about 300dp wide | The block alone. It has one link, so it opens one place. |
| Medium | `systemMedium`, about 364 by 170 | 300dp wide or more, under 260dp tall | The block on the left, about 40% wide. Beside it, the list or a second block. |
| Large | `systemLarge`, about 364 by 382 | 300dp wide and 260dp tall or more | The block across the top, about 120 points tall, with the list under it. |
| Lock screen | `accessoryInline`, `accessoryRectangular`, `accessoryCircular` | None | The figure and one line, as plain text in the system's one tint. No blocks. |

Android widgets resize. Lay out from the size the launcher reports (`widgetInfo.width` and `height`, in dp), never the cell count. Fit as many 48dp rows as the height allows, and at least one.

### The block

| Part | Value | Why |
|---|---|---|
| Corners | 12 points between tiles on iPhone, 20dp on Android | iPhone's own edge rounds the outer corners. Android draws the whole tile on the wallpaper. |
| Gap | 4 points on iPhone, 6dp on Android | iPhone paints a background, so the tiles nearly fill it. Android shows wallpaper between them. |
| Padding | 14 | Slightly tighter than the app's blocks. |
| Title row | The area's shape at 16, its name at 15 semibold in `onBlockMuted` | As `BlockTitle` in the app. |
| Figure | 30 to 34, the display face at its heaviest | The one thing to read. It shrinks to fit rather than wrap. |
| Line | 15 medium in `onBlockMuted`, one or two lines | Never the mark colour, which fails contrast on the block. |
| Corner shape | 92 to 112, in the `corner` colour, turned −8 degrees, about a fifth off the right and bottom edges | `Block` draws it at 92 with `right: -14, bottom: -18` and `turn={-8}`. |

No figure to show, because someone is signed out or the data is too old to count? The line takes its place, at 19 bold in ink.

### A list beside or under the block

Rows sit on the app's page colour (`bg`), as its timeline does, not in a card inside the block. Each is 44 points (48dp) tall:

- on the left, a button that does the row's one thing;
- the title at 15 semibold;
- a muted line at 13, with the row's area shape at 11 in the muted ink.

A tap on the row opens its page. A tap on its button does only the button's job.

## Type

**Android** uses the theme's own fonts, by file. Copy them in with the `fonts` option of `react-native-android-widget`'s config plugin, and name them with `widgetFonts(theme)`:

```js
// app.config.js, in `plugins`
const fonts = '../../node_modules/@expo-google-fonts';
const bricolage = `${fonts}/bricolage-grotesque`;
const figtree = `${fonts}/figtree`;

const androidWidget = [
  'react-native-android-widget',
  {
    fonts: [
      `${bricolage}/700Bold/BricolageGrotesque_700Bold.ttf`,
      `${figtree}/500Medium/Figtree_500Medium.ttf`,
      `${figtree}/700Bold/Figtree_700Bold.ttf`,
    ],
  },
];
```

Never set `fontWeight` too: Android draws a fake bold over the file.

**iPhone** uses the system font with `design: 'rounded'`: heavy for the figure, semibold for titles. A widget extension cannot read the app's fonts, and `expo-widgets` does not bundle them again. Rounded SF is the nearest match.

Cap text-size growth at `dynamicTypeSize({ max: 'large' })`. Its frames are fixed, and the first size above the default cuts off words.

## Colour

Take every colour from the `widgetPalette(theme)` in the widget's props. Never write a hex value in the widget's code. Text on a block is `ink` and `onBlockMuted`, as in the app.

If the app has a dark mode, give the widget both palettes and pick by the phone's appearance:

- On iPhone, read `environment.colorScheme`.
- On Android, render `{ light, dark }` from the widget task, and the launcher switches between them.

A light-only app gives the light palette alone.

## Shapes

**iPhone** draws the app's PNGs, tinted: `Image uiImage={uri}` with `resizable()`, `renderingMode('template')` and `foregroundStyle(colour)`. A widget cannot read the app's bundle, so:

1. In the app, copy each PNG once into `widgetsDirectory` from `expo-widgets`, with `Asset.fromModule(shapeImage(name, theme.shapes))`.
2. Pass the file locations in the props.
3. Until they are copied, draw the widget without shapes. The words carry everything.

**Android** cannot tint a picture, so it draws `shapeSvg(name, colour, { own })` in an `SvgWidget`. Keep your own shapes as one JSON file of paths:

1. Draw their PNGs from it with `npx charlie marks shapes.json --out assets/marks`.
2. Pass the same file to `shapeSvg` as `own`. Both platforms then draw the same outline.

## Doing something from the widget

Each row or tile does one thing: what the app's own block or row does. It never does something the app would ask about first.

**iPhone has two ways:**

1. **A link into the app** (`Link destination="app://water/basil"`). The app acts on it as it opens. Simple, but it opens the app.
2. **A button that changes the widget's own props** (`Button onPress={() => ({ ticked: [...] })}`). WidgetKit runs it without the app.
   - The timeline holds the change until the app next opens or comes to the front. The app then sends it and republishes the widget.
   - A button changes only the entry on screen. A tick made late in the day is drawn unticked from the next entry until the app runs.

**Android** runs a `clickAction` in the widget's headless task, with the app closed. Do the thing there, redraw at once, then send it.

- **Refused for good by the server?** Undo it on the widget.
- **No signal?** Keep it, and let the app send it later.
- **Never show "done"** when the record does not say done.

Put a button beside the row's link, not inside it, so a tap never opens the page too. Its spoken label names the thing: "Mark Prune the roses done".

## Empty and stale states

- **Nothing to show yet** (never opened, or signed out): no figure, and one line saying how to fill it: "Open the app to see this week's jobs".
- **Nothing left**: the figure says so in the app's words ("All done", "Nothing"), and the line says when the next thing starts.
- **Old data**: hand the system a timeline of entries, each with words that are true from its moment.
  - Make the last entry safe to show for days: only the jobs still open a week later, with their dates, and no figure when the count cannot be known.
  - Time since something can step by the minute for the first half hour, then in wider steps.

## Platform traps

Each of these cost a native build to find.

**iPhone (`expo-widgets`)**

- **The layout function runs alone.** The `'widget'` directive runs it as a string in the widget's own JavaScript context. It may use only its props, its environment and the SwiftUI globals: no run-time imports, outside helpers or hooks.
- **Strip `null`s before `updateTimeline`.** The timeline is a property list, which has no `null`. One in the props makes the whole update throw, and the widget shows a red error box.
- **Draw a ring as two discs**: the colour, with the page colour over it. `strokeBorder` on a `Circle` drew a filled square.
- **Set `contentMarginsDisabled: true`** on the widget in app.json, and pad the content yourself. Otherwise a frame of background shows round the block.
- **Give the widget an `initialLayout`** in app.json, under the widget's `ios`. Without it, the widget is blank in the gallery and on the home screen until the app first publishes.
  - Point it at a file that imports only `@expo/ui` and `expo-widgets`, and passes default props to `createWidget`.
  - That file is bundled on its own with React Native stubbed out, so it cannot import the app's theme.
- **Widget stopped updating after a dependency change?** Restart Metro with `--clear`. babel-preset-expo decides once per process whether `expo-widgets` is installed, so an older Metro serves the layout as a plain function.
- **Leave `expo-widgets` out of Android autolinking** (`expo.autolinking.android.exclude`). Its Android side is a stub that clashes with the Android widget library over WorkManager.

**Android (`react-native-android-widget`)**

- **The widget has no React state.** A headless task registered at start-up draws it, even with the app closed. Read everything from a file or the phone's database.
- **The launcher redraws on `updatePeriodMillis`**, no more often than every 30 minutes. Write entries for the times the words change, and draw the one whose moment has come, as on iPhone.
- **Draw shapes as SVG.** An SVG can be any colour, but a picture cannot be tinted.
- **Set `maxResizeWidth` well past the widest layout**, such as 640dp. It caps how many columns a person can drag across, and the Pixel launcher counts more than the drawn width. At 420dp, a widget stopped at three of four columns (266dp), too narrow for the list beside the block.
- **Keep every Room database's constructor in the ProGuard rules.** In a release build, R8 removed WorkManager's, which the widget library uses, and the app closed at launch. Run a release build on an emulator after any change to native dependencies.
- **Keep handling old actions** until every widget has redrawn. One drawn by an old version can still send them.

**Both**

- **A widget change is native.** Prebuild and rebuild both apps; a JavaScript reload is not enough for app.json changes.
- **Check every size on a real home screen**: in light and dark if the app has dark, and at the largest text size the widget allows.
