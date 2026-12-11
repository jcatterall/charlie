# Migrating an existing app

This guide moves an app that has its own UI components onto charlie, one screen at a time, without a big switch-over.

## 1. Install side by side

Install charlie next to the app's current UI code. Nothing changes yet. Wrap the app in `ThemeProvider` with a theme whose areas match the app's existing kinds of thing and colours, so the two systems agree.

If the app's current colours differ from Soft Blocks, put them in the theme's `brand`, and copy each area's existing block and mark colours. Run `checkThemeContrast` on it: a failure there was already a failure in the app.

## 2. Map the components

Make a table of the app's components and the charlie component that replaces each. Where props differ, write a thin adapter in the app for now, and delete it once no screen uses it.

| Common app component | Charlie |
|---|---|
| A themed text | `Text` with `variant` and `tone` |
| A pill or rounded button | `Button` with `kind` |
| A coloured summary card | `Block` with `area` |
| A grouped list | `ListGroup` with `GroupRow` or `ListRow` |
| A page wrapper with safe areas | `Screen` |
| A confirm dialog | `useConfirm` for deletes; a toast with Undo for everything else |

### Share charlie's contexts with the old components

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

## 3. Move screens one at a time

1. Start with the simplest screen.
2. Replace every primitive, style and hand-written colour with charlie components.
3. Turn the screens lint config on for that file, then the folder.
4. Compare the screen before and after, in light and dark, at the largest text size and with Reduce Motion on. Screenshots side by side catch what tests cannot.
5. When a screen needs a look charlie lacks, add it to charlie with a test, release, and update the app.

## 4. Remove the old UI code

Once no screen imports the old components, delete them and turn the lint config on for every screen folder.

## 5. Move the design rules

Replace the generic parts of the app's design skill or guidelines with `npx charlie skill`, and keep only the app's own rules in its own file (see [AI agents](ai-agents.md)).
