# Principles

Decide any case that a component or guide does not cover.

How much goes on a screen comes first: see the twelve rules of [the essence](design-language.md#the-essence).

## Mobile first

Charlie is for phone apps on iPhone and Android, held in one hand:

- 48-point touch targets,
- the main action at the bottom, where a thumb can reach,
- sheets that slide up,
- swipe and pull gestures.

The components also run on the web, as on this site. Web and tablet layouts come second, so check every change on a phone first.

## The look: Soft Blocks

- **Soft blocks of colour, one shape per kind of thing**, so nothing is told apart by colour alone.
- **Two typefaces.** Bricolage Grotesque for titles, headings and figures; Figtree for the rest. An app may swap both.
- **One accent**, for links, quiet buttons and "now" markers. An area colour never stands in for it.
- **Pill buttons and chips, round corners.** Cards and blocks have 28-point corners, sheets 34. An inner corner is the outer one minus the gap: 28 with 12 of padding holds 16.
- **Dim dark mode.** The page is a deep violet-grey, never pure black, so it does not glare in a dark room.
- **Blocks are for tapping or glancing.** Charts and dense content go on a plain `Card`, with the area's `MarkBadge` beside the title.

## Behaviour

- **No "Are you sure?" for everyday actions.** [Save first, then offer Undo](giving-feedback.md#save-first-offer-undo) for at least 8 seconds. Only what Undo cannot reverse asks first, in a `ChoiceSheet` from `useConfirm`, never the system dialog.
- **The main action sits at the bottom.** A long form pins it there with `Screen footer`.
- **Defaults do the work.** The common case is open, tap, save.
- **Restyle, never rearrange.** People find controls by habit. Change colour, type and shape, but not where a control sits.
- **Nothing draws its first frame from a guess.** Start from the last value read, so a screen never shows a default and then jumps.

### Save is always enabled

If something is missing, the form stays open and `FormError` above the button says what.

```tsx
// Do: check on Save and say what is missing.
<FormError message={error} />
<Button
  label="Save plant"
  onPress={() => (name ? save() : setError('Enter a name'))}
/>

// Don't: grey the button out and leave people to guess why.
<Button label="Save plant" disabled={!name} onPress={save} />
```

## One way to do each thing

Two ways mean two things to learn, and one always behaves slightly differently. Decide once, write it down, and use it everywhere.

| Job | The one way |
|---|---|
| Add a new thing on a page | One "Add" pill at the top right of the header (the empty state repeats it) |
| Add to one list among several on a page | A dashed `MoreButton` under that list, not a pill too |
| Do the one thing a screen or mode is for | The primary `Button`, even when its word is "Done" |
| Close a sheet or form | `SheetHeader`'s round close button, through one `close()` helper |
| Ask about scope, or before a permanent delete | `ChoiceSheet` or `useConfirm`, never the system dialog |
| Say something happened | A toast from `useToast()` |
| Say a form is missing something | `FormError` above the main button |
| Say the whole app is in a state | One `WarningBanner`; no page repeats it |
| Show a list of like things | One `ListGroup`; cards are for mixed content |
| Show that there is nothing yet | `EmptyState` |
| Choose one of a few | One control for each kind of choice (see [Forms](forms.md)) |
| Write a duration, a moment, an amount | One helper each, used everywhere (see [Data display](data-display.md)) |
| Name a thing | One noun for it on every screen, button and toast |

**Do**
- Look for the existing way before adding a control.

**Don't**
- Add a second Add button at the foot of the page "for convenience".

## A figure never stands alone

Show the person's usual figure, or the period before, beside it. Keep it muted: a change is not good or bad by itself. See [Data display](data-display.md).

```tsx
<FigureCard
  title="Waterings"
  value="24"
  comparison="Was 19"
  direction="up"
  area="water"
/>
```

## Text is never cut off

Text wraps and its container grows. A short line on a card shrinks to fit with `useOneLine()`, then wraps at the largest sizes. Nothing ends in an ellipsis except a [`NoteRow`](components/notes.md#noterow), a glimpse of a note one tap away. See [Layout](layout.md#text-is-never-cut-off).

## Current platform practice

Charlie follows Apple's Human Interface Guidelines, Material Design 3, and WCAG 2.2 at level AA:

- **Touch targets of at least 48 points**, larger than Apple's 44 and WCAG 2.2's 24.
- **Text scales with the phone's text size**, and layouts grow to hold it.
- **Colour is never the only signal**, and a test checks every theme's contrast.
- **Motion is small, quick and optional**, with a complete still version for Reduce Motion.
- **Every action gets feedback**: a toast after a save, a pressed state, an error that says what to do.
- **A page first loads as a skeleton, not a spinner**, so nothing jumps.
- **Platform conventions where they matter**: SF Symbols on iPhone, Material Symbols on Android, safe areas, the keyboard, swipe to remove, pull to refresh.
- **Calm by default**: no streaks, scores or nagging, and no judging.

## How consistency is enforced

Screens never style anything themselves. The lint config fails a screen that:

- imports `View`, `Text`, `Pressable`, `ScrollView`, `StyleSheet` or another drawing primitive from `react-native`,
- passes a `style` prop,
- writes a colour such as `'#FFAA00'` by hand.

Need a look that does not exist? Add it to charlie, with a test. Every screen of every app then gets it, dark mode included.

Call `useColors()` inside the component. A colour kept outside it, such as a module-level constant, stays light even in dark mode.
