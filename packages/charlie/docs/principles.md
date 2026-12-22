# Principles

Use these rules to decide any case that a component or guide does not cover. Every screen built with charlie follows them. They are one part of the [design language](design-language.md).

How much goes on a screen is not here. That is the twelve rules of [the essence](design-language.md), which come first when you build or review a screen.

## Mobile first

Charlie is made for phone apps on iPhone and Android, held in one hand. Every size, gap and control starts from a phone screen:

- 48-point touch targets,
- the main action at the bottom, within reach of a thumb,
- sheets that slide up,
- swipe and pull gestures.

The components also run on the web through React Native Web, which is how the docs site shows them. Web and tablet layouts come second. Check every change on a phone first.

## The look: Soft Blocks

- **Soft blocks of colour, one shape per kind of thing.** Each area has a block colour and a shape, so nothing is told apart by colour alone.
- **Two typefaces.** Bricolage Grotesque for titles, headings and figures; Figtree for everything else. An app may swap both.
- **One accent.** The accent colour is for links, quiet buttons and "now" markers. An area colour never stands in for it.
- **Pill buttons and chips, round corners.** Cards and blocks have 28-point corners, sheets 34. An inner corner is the outer radius minus the gap, so a card with 28-point corners and 12 points of padding holds 16-point corners.
- **Dim dark mode.** The dark page is a deep violet-grey, never pure black, so it does not glare in a dark room.
- **Blocks are for things you tap or glance at.** Charts and dense content go on a plain `Card`, with the area's `MarkBadge` beside the title.

## Behaviour

- **No "Are you sure?" for everyday actions.** Save first, then offer Undo on a toast for at least 8 seconds. Only an action that Undo cannot reverse, such as a permanent delete, asks first. It asks in a `ChoiceSheet` from `useConfirm`, never the system dialog.
- **Save is always enabled.** If Save is tapped with something missing, the form stays open and `FormError` above the button says what is missing, in a few words.
- **The main action sits at the bottom, within reach of one thumb.** A long form pins it there with `Screen footer`.
- **Choose sensible defaults.** The common case should be open, tap, save.
- **Restyle, never rearrange.** People find controls by habit. A visual change may change colour, type and shape, but not where a control sits.
- **Nothing draws its first frame from a guess.** A screen that mounts again starts from the last value it read, so it does not show a default and then jump.

### Save first, offer Undo

```tsx
// Do: act, then say what happened and offer Undo.
await archivePlant(plant.id);
toast({ message: `${plant.name} removed`, area: 'sow', undo: () => restorePlant(plant.id) });

// Don't: ask before an everyday action.
Alert.alert('Are you sure?', 'Remove this plant?', [{ text: 'No' }, { text: 'Yes', onPress: remove }]);
```

### Save is always enabled

```tsx
// Do: check on Save and say what is missing.
<FormError message={error} />
<Button label="Save plant" onPress={() => (name ? save() : setError('Enter a name'))} />

// Don't: grey the button out and leave people to guess why.
<Button label="Save plant" disabled={!name} onPress={save} />
```

## One way to do each thing

When the same job can be done two ways, people have to learn both, and one of them always behaves slightly differently. Decide once, write the decision down in one line, and use it everywhere.

| Job | The one way |
|---|---|
| Add a new thing on a page | One "Add" pill at the top right of the header; the empty state repeats it |
| Add to one list among several on a page | A dashed `MoreButton` under that list, and no pill for the same thing |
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

**Do** look for the existing way before adding a control. **Don't** add a second way to do the same job "for convenience". Examples: an Add button in the header and another at the foot of the page, or a swipe and a menu that ask different things.

## A figure never stands alone

Beside every figure, show the person's usual figure or the period before, in muted text and never in colour. A change is not good or bad by itself. See [Data display](data-display.md).

```tsx
<FigureCard title="Waterings" value="24" comparison="Was 19" direction="up" area="water" />
```

## Text is never cut off

Running text wraps and its container grows. A short line on a card shrinks to fit with `useOneLine()`, and wraps at the largest text sizes. Nothing ends in an ellipsis. See [Layout](layout.md).

## Current platform practice

Charlie follows Apple's Human Interface Guidelines, Material Design 3, and WCAG 2.2 at level AA:

- **Touch targets of at least 48 points**, larger than Apple's 44 and WCAG 2.2's 24.
- **Text that scales with the phone's text size**, in layouts that grow rather than cut text off.
- **Colour is never the only signal**, and a test checks contrast for every theme.
- **Motion is small, quick and optional.** Every animation has a complete still version for Reduce Motion.
- **Feedback for every action**: a toast after a save, a pressed state on every control, an error that says what to do.
- **Skeletons rather than spinners for a page's first load**, so the layout does not jump when content arrives.
- **Platform conventions where they matter**: SF Symbols on iPhone and Material Symbols on Android, safe areas, the keyboard, swipe to remove, pull to refresh.
- **Calm by default**: no streaks, scores or nagging, and nothing that makes a person feel judged.

## How consistency is enforced

Screens never style anything themselves. The lint config fails a screen that:

- imports `View`, `Text`, `Pressable`, `ScrollView`, `StyleSheet` or another drawing primitive from `react-native`,
- passes a `style` prop,
- writes a colour such as `'#FFAA00'` by hand.

So when a screen needs a look that does not exist, add or extend a component in charlie, with a test. A change to a token or a component then reaches every screen of every app at once. This is also what makes dark mode work.

Colours come from a hook, never an import. Call `useColors()` inside the component. A colour kept outside a component, such as a module-level constant, stays in its light value even in dark mode.
