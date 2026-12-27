# Migrating an existing app

Move an app that has its own UI components onto charlie, one screen at a time.

It has two parts:

1. **The redesign**: how to make the app look and feel like a charlie app. This matters most.
2. **[The mechanics](#the-mechanics)**: how to swap the components.

Already on charlie? See [Upgrading](upgrading.md).

## Swapping components is not the redesign

An app can install charlie, replace its cards with charlie's `Card`, and pass every check, yet look exactly as it did before: the same thin rows, the same lines of explanation, the same banners. That is a component swap, not a redesign. The redesign comes from rebuilding each screen from [the essence](design-language.md#the-essence), and that often cuts many things from each screen.

So **judge a migration by counting what is on each screen, not by counting imports.** A screen is done when it passes the twelve rules of the essence, not when it stops importing `View`.

Work in this order.

### 1. Start from the essence, on paper

Before touching code, write one page in the app's own repository. A decision record is a good place. It holds:

- **The essence in the app's terms.** Run an app that already follows it on a simulator, and look at each screen. Then say what the twelve rules mean here: which few blocks each tab opens on, what the one list is, what the one action is.
- **The app's areas**, each with its shape: the kinds of thing the app shows. A garden app might have `water`, `sow`, `prune` and `garden`.
- **A table of screens**: for each, what it shows from top to bottom, in one line.
- **What is cut, moved or folded away**, each by name. See [what to cut, and what to keep](design-language.md#what-to-cut-and-what-to-keep).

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

Show the owner the before and after screenshots of every screen side by side, with the list of cuts. Expect some cuts to come back. Put them back smaller than they were, and record both lists. How to tell a feature from clutter beforehand is in [what to cut, and what to keep](design-language.md#what-to-cut-and-what-to-keep).

### 5. Keep the app's own kit only for gaps

Once the screens are rebuilt, most of the app's old UI kit has no importers. Delete what is unused. Keep a part only where charlie has nothing for the job.

Then list what is left. **Each part that is left is a candidate for charlie**: add it there with a test and a docs page, so the next app does not write it again. Parts found this way include a row that picks a date, a full-screen photo viewer, a sheet that moves above the keyboard and asks before throwing away changes, and sign-in buttons for Apple and Google. All four are on the [roadmap](roadmap.md). A part that only one app could ever want stays in the app, built from charlie's tokens and `useColors()`.

**Don't**
- Keep a second way of drawing something charlie already draws, "for now". For example, an app kept a context that told its old rows when a name was botanical. Once charlie's rows took italic runs, the context did nothing, yet every screen still set it. Work out the look from the data where it is used, and delete the helper that stood in for it.

## The mechanics

### Install side by side

Install charlie next to the app's current UI code. Nothing changes yet. Wrap the app in `ThemeProvider` with a theme whose areas match the app's existing kinds of thing and colours, so the two systems agree.

If the app's colours differ from Soft Blocks, put them in the theme's `brand`, and copy each area's existing block and mark colours. Run `checkThemeContrast` on the theme. A failure there was already a failure in the app.

**An app with no dark mode** still has to give `createTheme` a dark scheme, because the contrast check reads both. Until `createTheme` can be told the app is light only (see the [roadmap](roadmap.md)), pass the light colours as the dark ones and force the light scheme. The check is then quiet, and the dark colours are never shown:

```tsx
import { createTheme, lightNeutrals } from '@jcatterall/charlie';

const leaf = { block: '#CFE8C4', mark: '#2F6B3A' };
const areas = {
  prune: { shape: 'leaf', light: leaf, dark: leaf },
} as const;

export const theme = createTheme({
  // Each area's `dark` is the same as its `light`:
  // `createTheme` needs both.
  areas,
  brand: { light: brand, dark: { ...lightNeutrals, ...brand } },
});

<ThemeProvider theme={theme} scheme="light">
  {children}
</ThemeProvider>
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

## Taking a new release

Already on charlie? [Upgrading](upgrading.md) has the steps for each version, and what is worth adopting from it.
