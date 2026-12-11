# Home-screen widgets

A widget is the app's block on the home screen. It should look like the block a person already knows from the app, in the same colour, with the same shape in the corner and the same words, so it reads at a glance and never as a second design.

A widget is drawn apart from the app: on iPhone by SwiftUI through `expo-widgets`, on Android by RemoteViews through `react-native-android-widget`. Neither can use charlie's components, hooks or theme. So charlie gives widgets plain values from `@jcatterall/charlie/widgets`, which imports nothing from React Native at run time:

| Export | What it is |
|---|---|
| `widgetPalette(theme, scheme?)` | The theme's colours as hex: the neutrals, and for each area its `block`, `mark`, `corner` (the large corner shape's deeper step, as `Block` draws it) and `shape` name. Store it in the widget's props. |
| `SHAPE_PATHS` | The eight built-in shapes as SVG paths in a 48 by 48 box, the same outlines the PNGs are drawn from. |
| `shapeSvg(shape, colour, { own, turn })` | A shape as a one-colour SVG, for Android's `SvgWidget`. `own` takes the app's shapes, from the same JSON file `npx charlie marks` draws their PNGs from. |
| `widgetFonts(theme)` | The font file names Android's `fontFamily` takes: `display`, `text` and `textBold`. |
| `withAlpha(hex, opacity)` | A colour with an alpha byte, for a view that cannot set its own opacity. |
| `WidgetPalette`, `WidgetArea` | The types `widgetPalette` returns. The palette has `bg`, `surface`, `fill`, `line`, `ink`, `muted`, `onBlockMuted`, `primary`, `onPrimary`, `accent`, `ok`, `okButton`, `onOkButton` and `areas`. An area's `shape` is empty when the theme gave a picture rather than a name. |
| `ShapePaths` | The type of `own`: each shape name with one path, or a list of paths joined together. |

`widgetPalette` gives the light colours unless given `scheme`: store both, and pick by the phone's scheme in the widget. An unknown name in `shapeSvg` draws a pebble, as `Mark` does, and `turn` rotates the shape in degrees about its middle.

Two apps use it: Chuckleberry's Log and History widgets, and Trowel's week widget. The code to copy from is theirs: `apps/mobile/src/widgets/` in each.

## What a widget shows

**One block per thing, as the app draws it.** A block is the area's colour, with a small title and its shape, one big figure and one muted line, and the area's shape large in the bottom-right corner, cut off by the edge. The figure leads, because a widget is read from across a room. Example: Trowel's widget is the week's To do block, "To do", "4 jobs", and the next job as the line.

**The app's own words.** The figure and the line are the words the matching block uses in the app, worked out by the same function. Trowel's widget says "4 jobs" because the week's block does (`weekBlocks`); Chuckleberry's tiles take `cardWords`. A widget that says "4 jobs to do" while the app says "4 jobs" reads as two products.

**A widget takes one fixed area colour**, so it is recognisable on the home screen among other apps' widgets. Choose the area of the block the widget stands for and never change it: not for the next item's kind, not for the season, not for a state. Trowel's widget is always the garden's green, the To do block's mint, whatever kind of job is next; a job's kind shows only as its small shape beside it in a list, drawn in the muted ink, not in its area's colour. A widget that changes colour says something changed when nothing did, and is harder to find. A widget made of several of the app's own cards, as Chuckleberry's are, keeps each card's area colour, and the same cards in the same order every time.

**What never goes in a widget:**

- Anything that needs reading: a sentence of explanation, a chart, a tip. Chuckleberry leaves History's highlights and chart off for this reason.
- A figure the widget cannot keep true without the app. A widget is drawn when the system chooses, so a guess goes stale. Chuckleberry's "Next sleep" guess is left off.
- A score, a streak or a nag. A finished list says "All done" and when the next thing starts.
- Emoji, exclamation marks, or colour as the only signal. Every state has a word: "Done", "All done".
- A second design. No gradients, glass, photos or brand marks the app's blocks do not have.

## Layout by size

| Size | iPhone | Android | What it holds |
|---|---|---|---|
| Small | `systemSmall`, about 170 points square | under about 300dp wide | The block alone, filling the widget. One link: a small widget opens one place. |
| Medium | `systemMedium`, about 364 by 170 | 300dp wide or more, under 260dp tall | The block on the left, about 40% wide, and the list or a second block beside it. |
| Large | `systemLarge`, about 364 by 382 | 300dp wide and 260dp tall or more | The block across the top, about 120 points tall, and the list under it. |
| Lock screen | `accessoryInline`, `accessoryRectangular`, `accessoryCircular` | none | Plain text in the system's tint: the figure and one line. No blocks; the system draws them in one colour. |

Android widgets are resizable, so lay out from the size the launcher reports (`widgetInfo.width` and `height`, in dp), never from the cell count. Fit as many rows as the height has room for at 48dp each, and never fewer than one.

### The block

| Part | Value | Why |
|---|---|---|
| Corners | 12 points between tiles on iPhone, 20dp on Android | iPhone's own rounded edge cuts the outer corners, so only the seams show. Android draws the whole tile on the wallpaper. |
| Gap | 4 points on iPhone, 6dp on Android | iPhone always paints the widget's background and never shows the wallpaper, so the tiles nearly fill it. Android shows the wallpaper between them. |
| Padding | 14 | As the app's blocks, slightly tighter for the smaller space. |
| Title row | the area's shape at 16, its name at 15 semibold in `onBlockMuted` | `BlockTitle` in the app. |
| Figure | 30 to 34, the display face at its heaviest | The one thing to read. It shrinks to fit rather than wrap. |
| Line | 15 medium in `onBlockMuted`, one or two lines | Never the mark colour: it fails contrast on the block. |
| Corner shape | 92 to 112, `corner` colour, turned −8 degrees, about a fifth off the right and bottom edges | `Block` draws it at 92 with `right: -14, bottom: -18` and `turn={-8}`. |

With no figure to show (signed out, or the data is too old to count), the line takes the figure's place at 19 bold in ink.

### A list beside or under the block

Rows sit on the app's paper (`bg`), as the app's timeline does, not in a card inside the block. Each row is 44 points (48dp) tall: a button on the left that does the one thing, then the title at 15 semibold and a muted line at 13 with the row's area shape at 11 in the muted ink. A row opens its page; its button does not also open it.

## Type

**Android:** the theme's own faces, by file. Copy the files into the app with `react-native-android-widget`'s `fonts` in app.json, and name them with `widgetFonts(theme)`:

```json
["react-native-android-widget", { "fonts": [
  "../../node_modules/@expo-google-fonts/bricolage-grotesque/700Bold/BricolageGrotesque_700Bold.ttf",
  "../../node_modules/@expo-google-fonts/figtree/500Medium/Figtree_500Medium.ttf",
  "../../node_modules/@expo-google-fonts/figtree/700Bold/Figtree_700Bold.ttf"
] }]
```

Never set `fontWeight` on a file face; Android draws a fake bold over it.

**iPhone:** the system font with `design: 'rounded'`, heavy for the figure and semibold for titles. A widget extension cannot read the app's fonts without bundling them a second time into the extension, which `expo-widgets` does not do; rounded SF is the nearest system face to Bricolage and Figtree. Cap text size growth at `dynamicTypeSize({ max: 'large' })`: a widget's frames are fixed, and the first size above the default cuts its words.

## Colour

Store `widgetPalette(theme)` in the widget's props, or the parts the widget uses, and draw only from it. Never write a hex value in the widget's code. Text on a block is `ink` and `onBlockMuted`, as in the app.

**Light and dark.** If the app has a dark mode, give the widget both palettes and pick by the phone's appearance: `environment.colorScheme` on iPhone, and on Android render `{ light, dark }` from the task, which the launcher switches between. Chuckleberry does this. An app that is light only, as Trowel is, gives the widget the light palette alone.

## Shapes

**iPhone** draws shapes from the app's PNGs, tinted: `Image uiImage={uri}` with `resizable()`, `renderingMode('template')` and `foregroundStyle(colour)`. A widget cannot read the app's bundle, so the app copies each PNG it needs into `widgetsDirectory` from `expo-widgets` once, with `Asset.fromModule(shapeImage(name, theme.shapes))`, and passes the file locations in the props. Until they are copied, draw without them; the words say everything.

**Android** cannot tint a picture, so it draws `shapeSvg(name, colour, { own })` in an `SvgWidget`. Keep the app's own shapes as one JSON file of paths, draw their PNGs from it with `npx charlie marks shapes.json --out assets/marks`, and pass the same file to `shapeSvg` as `own`, so both platforms draw one outline.

## Doing something from the widget

A widget does one thing per row or tile, the thing the app's block or row does, and nothing the app asks before doing.

**iPhone has two ways:**

1. **A link into the app** (`Link destination="app://log/wake"`) that the app acts on as it opens. Simple, but it opens the app. Chuckleberry's Start and Wake do this.
2. **A button that changes the widget's own props** (`Button onPress={() => ({ ticked: [...] })}`). WidgetKit runs it without the app, so the change is held in the timeline until the app next runs and sends it. Trowel's ticks do this: `useWidgetTicks` sends held ticks when the app opens or comes to the front, then republishes. A button can change only the entry on screen, so a tick made late in the day is drawn unticked from the next entry until the app runs.

**Android** runs a `clickAction` in the widget's headless task, with the app closed. Do the thing there, redraw at once, then send it. If the server refuses it for good, undo it on the widget; if there is no signal, keep it and let the app send it later. Never show done when the record does not say done.

Put a button beside the row's link, not inside it, so a tap on one never also opens the page. Give a button a spoken label that names the thing: "Mark Prune the roses done".

## Empty and stale states

- **Nothing to show yet** (never opened, signed out): the block with no figure and one line saying how to fill it: "Open Trowel to see this week's jobs", "Open Chuckleberry to fill this widget".
- **Nothing left:** the figure says so in the app's words ("All done", "Nothing") and the line says when the next thing starts.
- **Old data:** a widget is drawn when the system chooses, so hand it a timeline of entries, each with the words true from its moment, and make the last entry safe to show for days. Trowel's last entry lists only the jobs still open a week on, with their dates, and drops the figure when it cannot know the count. Chuckleberry hands minutes for the first half hour, then wider steps.

## Platform traps

Each was found in Trowel or Chuckleberry and cost a build to find.

**iPhone (`expo-widgets`)**

- The layout function is turned into a string by the `'widget'` directive and run in the widget's own JavaScript context. It may use only its props, its environment and the SwiftUI globals: no imports at run time, no helpers outside it, no hooks.
- The timeline is a property list, which has no `null`. A `null` in the props makes the whole update throw and the widget shows a red error box. Strip `null`s before `updateTimeline`.
- `strokeBorder` on a `Circle` drew a filled square in the widget. Draw a ring as two discs, the colour and the paper over it.
- `contentMarginsDisabled: true` in app.json's widget, then pad the content yourself, or the system's margins leave a frame of background round the block.
- Give the widget an `initialLayout` (app.json, the widget's `ios`) pointing at a file that imports only `@expo/ui` and `expo-widgets` and passes default props to `createWidget`, so the gallery and a newly added widget draw something before the app has published. The file is bundled on its own with React Native stubbed out, so it cannot import the app's theme. Chuckleberry does this. Trowel does not yet, so until its app has first published, its widget is blank in the gallery and on the home screen.
- If the widget stops updating after a dependency change, restart Metro with `--clear`: babel-preset-expo decides once per process whether `expo-widgets` is installed, and a Metro started before served the layout as a plain function.
- `expo-widgets` must be left out of Android autolinking (`expo.autolinking.android.exclude`): its Android side is a stub that clashes with the Android widget library on WorkManager.

**Android (`react-native-android-widget`)**

- The widget is drawn by a headless task registered at start-up, which may run with the app closed. It must read everything from a file or the phone's database; it has no React state.
- The launcher redraws on `updatePeriodMillis`, no more often than every 30 minutes. Write entries for the times the words change and draw the one whose moment has come, as on iPhone.
- An SVG can be any colour; a picture cannot be tinted. Draw shapes as SVG.
- `maxResizeWidth` caps how many columns a person can drag the widget across, and the Pixel launcher counts more than the drawn width against it: at 420dp a Trowel widget stopped at three of four columns, 266dp, too narrow for the list beside the block. Set it well past the widest layout (Trowel uses 640dp).
- R8 in a release build removed WorkManager's database constructor, which the widget library uses, and the app closed at launch. Keep every Room database's constructor in the ProGuard rules, and run a release build on an emulator after any change to native dependencies.
- A widget drawn by an old version can still send an action the new one no longer draws. Keep handling old actions until every widget has redrawn.

**Both**

- A widget change is native: prebuild and rebuild both apps; a JavaScript reload is not enough for app.json changes.
- Check every size on a real home screen, light and dark if the app has dark, and the largest text size the widget allows.
