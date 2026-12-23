# Buttons and icons

These components start an action: a pill `Button`, a dashed `MoreButton` that adds to a list, a round `IconButton`, and the `Icon` and `Chevron` pictures.

| Need | Component |
|---|---|
| The main action of a screen or form: "Save plant" | `Button` |
| Add one more to a list or grid: "Add plant" | `MoreButton` |
| An action shown only as a picture, such as Close | `IconButton` |
| A picture beside words, with no action of its own | `Icon` or `Chevron` |

## Button

A pill button. A screen has one `primary` button, at the bottom where a thumb reaches it.

<!-- example: button-kinds -->

| Kind | Use it for |
|---|---|
| `primary` | The one main action: "Save plant". |
| `secondary` | A second action beside the main one: "Add photo". On a block or a notice it is raised, so it still reads as a button. |
| `quiet` | A text button in the accent colour: "Cancel". |
| `danger` | A quiet red button at the foot of a form: "Delete plant". |
| `destructive` | The filled red answer to a question: "Delete note". |
| `ok`, `warn` | An action that confirms, or one that needs care. |

A watering form ends with its main action. When it edits a plant that already exists, a quiet delete sits under it:

```tsx
<Button label="Save plant" onPress={save} />
{plant.id ? <Button label="Delete plant" kind="danger" onPress={remove} /> : null}
```

Use `size="sm"` for a button in a title row or at the side of a card. Use `icon` for a symbol before the words:

```tsx
<Header title="Plants" right={<Button label="Add" size="sm" onPress={addPlant} />} />
<Button label="Start timer" icon="play" onPress={startTimer} />
```

The `icon` sits before the label, in the label's colour. A screen reader never reads it, because the label already says what the button does.

<!-- example: button-icons -->

**Sizes.** A `md` button is at least 54 points high. A `sm` button is 40 points high and at least 72 wide. Its tap area reaches 6 points past each edge, so it is still 52 points to tap.

**Disabled.** A `disabled` button is faded to 40%, takes no taps and is announced as disabled.

**Loading.** Pass `loading` while the button's action is under way. A spinner in the button's text colour replaces the words. The button keeps its size, so nothing beside it moves. It takes no taps, and a screen reader hears it as busy. With Reduce Motion on, the spinner is three still dots.

<!-- example: button-loading -->

```tsx
const [saving, setSaving] = useState(false);

async function save() {
  setSaving(true);
  try { await savePlant(plant); } finally { setSaving(false); }
}

<Button label="Save plant" loading={saving} onPress={save} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The words on the button. |
| `onPress` | `() => void` | required | Runs when the button is tapped. |
| `onLongPress` | `() => void` | none | Runs when the button is pressed and held. |
| `kind` | `ButtonKind` | `'primary'` | One of the kinds above: `'primary' \| 'secondary' \| 'quiet' \| 'danger' \| 'destructive' \| 'ok' \| 'warn'`. |
| `size` | `'md' \| 'sm'` | `'md'` | `sm` is a smaller button, for a title row or the side of a card. |
| `disabled` | `boolean` | none | Fades the button, stops taps and tells a screen reader it is disabled. Never use it on Save. |
| `loading` | `boolean` | none | Shows a spinner in place of the words, at the same size, and stops taps. Announced as busy. |
| `icon` | `IconName` | none | A symbol before the label, in the label's colour: 18 points, or 16 on a `sm` button. Never read aloud. |
| `accessibilityLabel` | `string` | none | What a screen reader says, when it should differ from `label`. |

**Do**
- Name the button for what it does, in two or three words: "Save plant", "Add note".
- Keep Save enabled. If something is missing when it is tapped, show a `FormError`.
- Use `loading` only for a wait people notice, such as a save sent over the network.

**Don't**
- Disable Save until a form is complete. People cannot tell why it does nothing.
- Write "OK", "Submit" or "Yes".

### Letters and choices just before a tap

On a busy phone the last letters typed and a tap on Save can arrive together. A `Button` waits for those letters to be drawn before it runs `onPress`, so a save never uses the words from before them. The return key of `TextField` and `SearchField` does the same.

Inside a `DoubleTapShield`, a `Button` also waits for a choice tapped just before it, such as a `Chip` or a `Stepper`. Three functions do the same for controls of your own:

- **`useAfterTyping(onPress)`** is for a button that saves.
- **`useTyping(onChange)`** is for a field, or a wheel that sets a value.
- **`touchLanded()`** is for a shield of your own in place of `DoubleTapShield`. Call it in its `onTouchStartCapture`.

### Double taps

Many people tap twice. [`DoubleTapShield`](pages-and-sheets.md) guards what is under a sheet or a question. Two hooks keep the second tap from doing something of its own on a page:

- **`useOneTap(onPress)`** is for a button that leaves its page. It ignores a second tap within 0.6 seconds, which would leave the page beneath as well. `SheetHeader` and `BackButton` have it already.
- **`useSwapGuard(shown)`** is for a button whose place is taken by another once tapped, such as Start by Pause. The function it returns says whether the new button has been there for 0.4 seconds, so a tap is meant for it. `BlockCard`'s pill and toasts have it already. When a choice adds something above itself on a sheet, the choices stand lower until the phone draws the sheet's new height. Pass `useSwapGuard(choice, DOUBLE_TAP_MS)` there, which waits 0.6 seconds.
- **`afterListening(ms, done)`** is for a guard of your own. It is a timer that runs only while the phone can hear a tap, so a tap made in time but handed over late by a busy phone is still caught. It gives back a function that calls it off. `useSwapGuard` and `useStillRows` count their time with it.

```tsx
const settled = useSwapGuard(watering ? 'pause' : 'start');

<Button label={watering ? 'Pause' : 'Start'} onPress={() => { if (settled()) toggle(); }} />
```

## MoreButton

A dashed, full-width row that adds one more thing: "Add plant" under a list, "Add task" under a grid of blocks. The dashed edge, in the `outline` colour, shows the row is not an entry. A filled row would look like one more entry.

<!-- example: more-button -->

```tsx
<ListGroup>{plants.map((p) => <GroupRow key={p.id} title={p.name} onPress={() => open(p.id)} />)}</ListGroup>
<MoreButton label="Add plant" onPress={addPlant} />
```

Its round badge holds a plus when the row adds something. Use `icon="more"` for three dots when the row opens the rest of a list instead:

```tsx
<MoreButton label="View more" icon="more" accessibilityLabel="View more notes" onPress={openAllNotes} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The words on the row. |
| `onPress` | `() => void` | required | Runs when the row is tapped. |
| `icon` | `'plus' \| 'more'` | `'plus'` | `more` draws three dots, for a row that opens a list rather than adds to it. |
| `accessibilityLabel` | `string` | none | What a screen reader says, when it should say more than `label`. |

**Do** put it at the end of the list or grid it adds to. **Don't** use it for a screen's main action: that is the `primary` button.

## IconButton

A round button that shows only a picture. Its `label` is what a screen reader says, so name the action: "Close", never "X".

```tsx
<IconButton icon="close" label="Close" onPress={close} />
<IconButton icon="more" label="More" onPress={openActions} />
```

<!-- example: icon-buttons -->

It is drawn 40 points wide (`controlSize`). Its tap area reaches 8 points past each edge, so it is 56 points to tap, above the 48-point minimum. A named icon is drawn at 16 points in ink. A picture of your own, such as a `Chevron`, is drawn as given. Inside a `Block` or a `Notice`, it is raised (`useRaised`) so it stands out: the surface colour in light mode, a pale veil in dark.

Use an `IconButton` only where the picture is well known, such as close, more or edit. Anywhere else, a `Button` with words is clearer.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `icon` | `IconName \| Exclude<ReactNode, string>` | required | A name from `ICONS`, or a picture of your own such as a `Chevron`. |
| `onPress` | `() => void` | required | Runs when the button is tapped. |
| `label` | `string` | required | What a screen reader says: the action, such as "Close". |

**Do** name the action in the `label`: "Close", "Add plant". **Don't** name the picture: "X", "Plus".

## Icon and Chevron

Small pictures for actions and directions, the same size at every text size, drawn with each phone's own symbols: SF Symbols on iPhone, Material Symbols on Android and the web. They are decoration, so put the meaning in words or a label beside them. An area uses its `Mark` instead.

<!-- example: icons -->

```tsx
<Row gap="sm">
  <Icon name="calendar" />
  <Text tone="muted">Every 3 days</Text>
</Row>
<Chevron direction="right" />
```

`Chevron` points `left`, `right`, `up` or `down`. On Android and the web it uses Material's `chevron_left`, `chevron_right`, `keyboard_arrow_up` and `keyboard_arrow_down`, drawn a little larger than `size` so it matches the iPhone's.

`play`, `pause` and `stop` are drawn solid from plain shapes, not symbols, so they look the same on both phones. Android's symbol font only has thin outlines of them, which are faint inside a button. These three are hidden from screen readers.

### Icon names

`ICONS` holds one symbol for each idea. `IconName` is any of its names:

`plus`, `close`, `check` (a tick in a circle), `tick`, `minus`, `trash`, `alert`, `edit`, `search`, `settings`, `share`, `info`, `bell`, `filter`, `more`, `camera`, `photo`, `link`, `lock`, `resize`, `profile`, `calendar`, `clock`, `timeline` (the same clock), `timer` (a stopwatch), `history` (a clock turning back), `note`, `up`, `down`, `same`, `play`, `pause`, `stop`, `sun`, `undo`, `offline`, `cloudOff` and `warning`.

A name that is not in `ICONS`, such as a typo or a name from an older version, draws nothing and logs a warning in development. It never crashes the screen.

### Props

**Icon**

| Prop | Type | Default | Use |
|---|---|---|---|
| `name` | `IconName` | required | Which symbol to draw, by its name in `ICONS`. |
| `size` | `number` | `18` | The width and height, in points. |
| `tint` | `string` | none | A colour to use in place of the muted colour. |

**Chevron**

| Prop | Type | Default | Use |
|---|---|---|---|
| `direction` | `'left' \| 'right' \| 'down' \| 'up'` | `'right'` | Which way the arrow points. |
| `size` | `number` | `18` | The width and height, in points. |
| `tint` | `string` | none | A colour to use in place of the subtle colour. |

**Do** pick from `ICONS`: each is an outlined symbol that looks alike on both phones. **Don't** type a character such as "−" or "×" as an icon, because Android may draw a hyphen.

To add an icon, add its SF Symbol and Material Symbol names to `ICONS` in `primitives.tsx`. Check that both look alike, and add the icon to the docs example.
