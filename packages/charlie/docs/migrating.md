# Migrating an existing app

This guide moves an app that has its own UI components onto charlie, one screen at a time, without a big switch-over.

It has two halves. The first is about the design, and matters more: an app can swap every component and still not look or feel like a charlie app. The second is the mechanics of the swap. The last section lists what an app already on charlie's ideas should take from each release.

## Swapping components is not the redesign

Trowel, a garden app, moved onto charlie in two goes. The first, on 8 December 2026, installed charlie and replaced the app's cards with charlie's `Card`. Every check passed, and the screens looked as they had before: the same thin rows, the same lines of explanation, the same banners. Its owner said the move had "used some of the components but missed the real essence" of what makes a charlie app "simple, soft blocky" and "really nice and uncluttered". The second go, two days later, rebuilt each screen from [the essence](design-language.md) and cut more than a dozen things. Only that one was the redesign.

The lesson: **a migration is judged by counting what is on each screen, not by counting imports.** A screen is moved when it passes the twelve rules of the essence, not when it no longer imports `View`.

So work in this order.

### 1. Start from the essence, on paper

Before touching code, write one page in the app's own repository (a decision record is the right place):

- **The essence in the app's terms.** Run an app that already has it, such as Chuckleberry, on a simulator and look at each screen. Then say what the twelve rules mean here: which few blocks each tab opens on, what the one list is, what the one action is.
- **The app's areas**, each with its shape: the kinds of thing the app shows. Trowel has nine, among them `water`, `sow`, `prune` and `garden`.
- **A table of screens**: for each, what it shows from top to bottom, in one line.
- **What is cut, moved or folded away**, each by name. See [what to cut, and what to keep](design-language.md).

Take screenshots of every screen before starting, on both platforms. They are the "before" the owner will judge against.

### 2. Rebuild one screen as the pattern

Pick the app's most used screen, not its simplest: it has the most to cut, and every other screen will copy it. Rebuild it completely from charlie's components by the essence. Then look at it on an iPhone simulator and an Android emulator, and fix it until it is right on both, before any other screen starts. In Trowel this was the week page and its job row; six builders then copied their layout, their imports and their wording for the other screens.

A pattern checked on one platform is not a pattern. Android wraps text sooner and draws the tab bar differently, and a fault copied to twenty screens is twenty fixes.

### 3. Brief each screen

The rest of the screens can then be built side by side, by people or by agents, each from the same written brief. The brief that worked for Trowel had these parts, in this order:

1. **Read first**: the decision record, the app's rules, charlie's skill and `screen-patterns.md`, then the pattern screen's files by path.
2. **The essence in one paragraph**, so nobody builds before reading it.
3. **How to build**: which charlie components to compose and the app's area names; no `StyleSheet`, `style`, colours or React Native primitives in a rewritten file; which of the app's own parts are still allowed, by name, and why.
4. **What must still work**: the behaviour that matters (Undo, offline saving, links into the app), and the features the owner has said to keep.
5. **Whose files are whose.** Each builder owns its screens' files; a shared file gets the smallest change, and the report says so.
6. **How to check**, and what not to touch: the type check; who runs the simulators; never stop a server someone else is using.
7. **What to report**, in under 300 words: files rewritten and deleted, what was cut or folded, anything charlie lacked, what was not checked.

Give the web the same brief with the phone's screens as its spec: the phone decides what each screen shows and in what order, and the web matches it screen for screen.

### 4. Judge the cuts with the owner

Show the owner the before and after screenshots of every screen side by side, with the list of cuts. Expect some to come back: Trowel's owner restored four. Put them back smaller rather than as they were, and record both lists. How to tell a feature from clutter beforehand is in [the design language](design-language.md).

### 5. Keep the app's own kit only for gaps

When the screens are rebuilt, most of the app's old UI kit has no importers. Delete what is unused, and keep a part only where charlie has nothing for the job. Then list what is left: **each survivor is a candidate for charlie**, to be added there with a test and a docs page so the next app does not write it again.

Trowel's survivors were a row that picks a date, a full-screen photo viewer, a sheet that avoids the keyboard and asks before discarding changes, and the sign-in buttons for Apple and Google. All four are now on the [roadmap](roadmap.md). A part that only one app could ever want stays in the app, built from charlie's tokens and `useColors()`.

**Don't** keep a second way of drawing something charlie already draws "for now". Trowel kept a context that told its old rows when a name was botanical; once charlie's rows took italic runs it did nothing, and it was still being set on every screen. Work out a look from the data at the point of use, and delete the helper that stood in for it.

## The mechanics

### Install side by side

Install charlie next to the app's current UI code. Nothing changes yet. Wrap the app in `ThemeProvider` with a theme whose areas match the app's existing kinds of thing and colours, so the two systems agree.

If the app's current colours differ from Soft Blocks, put them in the theme's `brand`, and copy each area's existing block and mark colours. Run `checkThemeContrast` on it: a failure there was already a failure in the app.

**An app with no dark mode** still has to give `createTheme` a dark scheme, because the contrast check reads both. Until `createTheme` can be told the app is light only (see the [roadmap](roadmap.md)), pass the light colours as the dark ones and force the scheme, so the check is quiet and the dark set is never shown:

```tsx
import { createTheme, lightNeutrals } from '@jcatterall/charlie';

export const theme = createTheme({
  areas,                                             // each area's `dark` left out, or the same as its `light`
  brand: { light: brand, dark: { ...lightNeutrals, ...brand } },
});

<ThemeProvider theme={theme} scheme="light">{children}</ThemeProvider>
```

### Map the components

Make a table of the app's components and the charlie component that replaces each. Where props differ, write a thin adapter in the app for now, and delete it once no screen uses it.

| Common app component | Charlie |
|---|---|
| A themed text | `Text` with `variant` and `tone` |
| A pill or rounded button | `Button` with `kind` |
| A coloured summary card | `Block` with `area` |
| A grouped list | `ListGroup` with `GroupRow` or `ListRow` |
| A page wrapper with safe areas | `Screen` |
| A confirm dialog | `useConfirm` for deletes; a toast with Undo for everything else |

#### Share charlie's contexts with the old components

Some charlie components pass information down through React context, and an app's own components that stay for now may read the same kind of thing. If the app keeps its own copy of such a context, the two halves stop talking to each other, and nothing fails: the compiler is happy and the screen just looks or behaves slightly wrong. Re-export charlie's instead of keeping your own:

| Context | Set by | What breaks with two copies |
|---|---|---|
| `SheetArea` | `Screen area` | Controls inside a form, such as a running timer, lose the form's area colour |
| `OnBlock` | `Block` | Secondary text inside a block takes the page's colour, not the one made for blocks |
| `BottomOverlay` | the app, around its pages | Pages stop leaving room for a bar floating over the bottom, so the last card hides under it |
| `ScrollRefContext` | `Screen` | A card dragged near the edge no longer scrolls the page |
| `DockSpace` | the app, around its pages | A toast no longer moves above a page's docked bar, and covers its Done |
| `UnderSheet` | the app, while a sheet is open | Pages under the sheet stay reachable by a screen reader |

```ts
// The app's old tokens file
export { OnBlock, SheetArea } from '@jcatterall/charlie';
```

The same goes for a colour lookup that compares palette objects (`color === dark`): keep handing it the same objects.

### Move screens one at a time

1. Start with the pattern screen from step 2 above, then the screens that copy it.
2. Rebuild the screen from the essence: decide its blocks, its one list and its one action first, then replace every primitive, style and hand-written colour with charlie components.
3. Turn the screens lint config on for that file, then the folder.
4. Compare the screen before and after, in light and dark, at the largest text size and with Reduce Motion on. Screenshots side by side catch what tests cannot.
5. When a screen needs a look charlie lacks, add it to charlie with a test, release, and update the app.

### Remove the old UI code

Once no screen imports the old components, delete them and turn the lint config on for every screen folder.

### Move the design rules

Replace the generic parts of the app's design skill or guidelines with `npx charlie skill`, and keep only the app's own rules in its own file (see [AI agents](ai-agents.md)).

## Taking a new release

What an app should pick up from each release, beyond what the package's `CHANGELOG.md` lists as changed.

### 0.3.0

For any app on 0.2:

- **Read "Before upgrading" in the changelog first.** Tests need a worklets mock (`jest.mock('react-native-worklets', () => require('react-native-worklets/src/mock'))`), the app needs `react-native-sortables` 1.10 installed, every `Stepper` needs a `label`, and a `SwitchRow` no longer sits in a `ListGroup`.
- **The controls now look and behave as Chuckleberry's do**: chips, fields and unchosen tiles have an `outline` edge, rows with no `onPress` are read as one sentence, and the toast is the `bar` colour. Look at each screen once in light and dark.
- **`StepList` numbers sit beside the first line** of a step that wraps, where they were centred on the whole step. Nothing to change; look at any long steps once.
- **A theme with its own mark colours** may fail the wider contrast check, which now reads each mark against the page and cards. Darken the mark in light mode, or lighten it in dark mode.
- **Run `npx charlie skill` again**, so agents read the essence before they build.

For Chuckleberry, which charlie was made from. On 10 December 2026 it still draws from its own `@chuckleberry/ui` package and does not yet depend on charlie, so each of these is either a small change to that package now, or comes free on the day it moves:

| Take | Why | Where in Chuckleberry |
|---|---|---|
| `StepList`'s alignment | Its steps centre the number on a step that wraps, so the number of a three-line step sits by the second line | `packages/ui/src/patterns.tsx`: `alignItems: 'flex-start'`, and the offset charlie's `StepList` works out |
| `shapeSvg`, `widgetPalette` and `widgetFonts` from `@jcatterall/charlie/widgets` | Its widgets carry their own copies, which must be changed by hand whenever a shape or a colour changes | `apps/mobile/src/widgets/shapes.ts` and `props.ts`; its own `bottle` shape goes in `shapeSvg`'s `own` |
| Italic runs (`RichText`) | A medicine's or a book's name inside a row's title, without a second component | Any `GroupRow`, `ListRow` or `Header` subtitle |
| `Button loading` | A button can hold its own spinner and keep its size while its action runs, where a page today hides the button and shows a `Spinner` in its place | `apps/mobile/src/app/import.tsx`, while it saves |
| `SearchField`, with `autoFocus` | It has no search box of its own; a sheet whose whole point is to find one thing should open with the keyboard up | The add sheet, once its list is long enough to search |
| `TextField` `ref`, `autoFocus` and `returnKeyType` | "Next" on the keyboard can move to the following box | Any form with two boxes in a row |
| `GroupRow` `image`, `chevron` and `trailing`; `Tile` `image` | A photo in a row, a row whose tap adds with no arrow, a small button at a row's end | Wherever a row's tap acts in place, where today's arrow says it opens a page |
| `PhotoTile`, `PhotoGrid`, `Disclosure`, `ActionSheet`, `Notice` | General parts it does not have yet | Wherever it next needs one, in place of writing its own |
| `BlockGrid`, `BlockCard`, `EditBar` and `@jcatterall/charlie/grid` | They are its own Today grid, lifted so Trowel's week could share it; on the day it moves its copies can go | `packages/ui/src/home.tsx` (`HomeGrid` becomes `BlockGrid`, `HomeCard` becomes `BlockCard`, whose `running` is now `outlined` and `icon` is now `shape`), the `EditBar` in `layout.tsx`, and `packages/core/src/home.ts` (`packHome` becomes `packCards`; `parseHome` becomes `parseCards(text, known, fallback)`). Sortables logs a "Dependencies should only be used on the web" warning in development; Trowel hides that one line with `LogBox.ignoreLogs` |
| `MiniBars` | A week of bars on a full-width card, where a figure alone says less | A full-width Today card with a figure a day |
| The twelve rules of [the essence](design-language.md) | They were read off Chuckleberry's screens, so it mostly passes; the Activities page, as it ran on a simulator that day, had two pills beside its title ("Edit" and "Add"), which rule 2 would make one pill and a "More" button | Its tab pages |

Chuckleberry already has its own `MoreButton`, `MenuTile`, `FigureCard` and `Timeline`; charlie's were made from them and have the same names.
