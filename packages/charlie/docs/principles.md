# Principles

These are the rules every screen built with charlie follows. When a component or guide does not cover a case, decide it with these. They are one part of the [design language](design-language.md).

What goes on a screen, and how little, is not here: that is the twelve rules of [the essence](design-language.md), which come first when building or reviewing a screen.

## Mobile first

Charlie is designed for phone apps on iPhone and Android, held in one hand. Every size, spacing and control starts from a phone screen: 48-point touch targets, the main action at the bottom within reach of a thumb, sheets that slide up, and swipe and pull gestures. The components also run on the web through React Native Web, which is how the docs site shows them, but web and tablet layouts are secondary. Check every change on a phone first.

## The look: Soft Blocks

- **Soft blocks of colour, one shape per kind of thing.** Each area has a block colour and a shape, so nothing is told apart by colour alone.
- **Two typefaces.** Bricolage Grotesque for titles, headings and figures; Figtree for everything else. An app may swap both.
- **One accent.** The accent colour is for links, quiet buttons and "now" markers. An area colour never stands in for it.
- **Pill buttons and chips, round corners.** Cards and blocks are 28, sheets 34. An inner corner is the outer radius minus the gap, so a 28 card with 12 padding holds 16 corners.
- **Dim dark mode.** The dark page is a deep violet-grey, never pure black, so it does not glare in a dark room.
- **Blocks are for things you tap or glance at.** Charts and dense content stay on a plain `Card`, with the area's `MarkBadge` beside the title.

## Behaviour

- **No "Are you sure?" for everyday actions.** Save first, then offer Undo on a toast for at least 8 seconds. Only an action Undo cannot reverse, such as a permanent delete, asks first, in a `ChoiceSheet` from `useConfirm`, never the system dialog.
- **Save is always enabled.** Tapped with something missing, the form stays open and `FormError` above the button says what, in a few words.
- **The main action sits at the bottom, within reach of one thumb.** Long forms pin it there with `Screen footer`.
- **Choose sensible defaults.** The common case should be open, tap, save.
- **Restyle, never rearrange.** People find controls by habit. A visual change changes colour, type and shape, not where a control sits.
- **Nothing draws its first frame from a guess.** A screen that mounts again starts from the last value it read, so it does not flash a default and jump.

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

When the same job is done two ways, people have to learn both, and one of them is always slightly wrong. Decide once, write the decision down in one line, and use it everywhere.

| Job | The one way |
|---|---|
| Add a new thing on a page | One "Add" pill at the top right of the header; the empty state repeats it |
| Add to one list among several on a page | A dashed `MoreButton` under that list, and no pill for the same thing |
| Do the one thing a screen or mode is for | The primary `Button`, even when its word is "Done" |
| Close a sheet or form | `SheetHeader`'s round close button, through one `close()` helper |
| Ask a question of scope or before a permanent delete | `ChoiceSheet` or `useConfirm`, never the system dialog |
| Say something happened | A toast from `useToast()` |
| Say a form is missing something | `FormError` above the main button |
| Say the whole app is in a state | One `WarningBanner`; no page repeats it |
| Show a list of like things | One `ListGroup`; cards are for mixed content |
| Show nothing | `EmptyState` |
| Choose one of a few | One control for each kind of choice (see [Forms](forms.md)) |
| Write a duration, a moment, an amount | One helper each, used everywhere (see [Data display](data-display.md)) |
| Name a thing | One noun for it on every screen, button and toast |

**Do** look for the existing way before adding a control. **Don't** add a second route to the same job "for convenience": a button in the header and another at the foot, or a swipe and a menu that differ in what they ask.

## A figure never stands alone

Put the person's own usual figure, or the period before, beside every figure, in muted text and never in colour: a change is not good or bad by itself. See [Data display](data-display.md).

```tsx
<FigureCard title="Waterings" value="24" comparison="Was 19" direction="up" area="water" />
```

## Text never truncates

Running text wraps and its container grows. A short line on a card shrinks to fit with `useOneLine()`, and wraps at the largest text sizes. Nothing ends in an ellipsis. See [Layout](layout.md).

## Modern UI and UX practice

Charlie follows current platform guidance from Apple's Human Interface Guidelines and Material Design 3, and WCAG 2.2 at level AA:

- **Touch targets of at least 48 points**, larger than Apple's 44 and WCAG 2.2's 24.
- **Text that scales with the phone's text size**, and layouts that grow rather than cut text off.
- **Colour that is never the only signal**, and contrast that a test checks for every theme.
- **Motion that is small, quick and optional.** Every animation has a complete still version for Reduce Motion.
- **Feedback for every action**: a toast after a save, a pressed state on every control, an error that says what to do.
- **Skeletons rather than spinners for a page's first load**, so the layout does not jump when content arrives.
- **Platform conventions where they matter**: SF Symbols on iPhone and Material Symbols on Android, safe areas, the keyboard, swipe to remove, pull to refresh.
- **Calm by default**: no streaks, scores or nagging; nothing that makes a person feel judged.

## How consistency is enforced

Screens never style anything themselves. The lint config fails a screen that:

- imports `View`, `Text`, `Pressable`, `ScrollView`, `StyleSheet` or another drawing primitive from `react-native`,
- passes a `style` prop,
- writes a colour such as `'#FFAA00'` by hand.

So when a screen needs a look that does not exist, add or extend a component in charlie, with a test. A change to a token or a component then reaches every screen of every app at once, which is also what makes dark mode work.

Colours come from a hook, never an import. Call `useColors()` inside the component. A colour kept outside a component, such as a module-level constant, stays light for ever.
