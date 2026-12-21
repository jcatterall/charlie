# Buttons and icons

## Button

A pill button. One `primary` button per screen, at the bottom within reach of a thumb.

<!-- example: button-kinds -->

| Kind | Use |
|---|---|
| `primary` | The one main action: "Save entry" |
| `secondary` | A second action beside it |
| `quiet` | A text button in the accent colour: "Cancel" |
| `danger` | A quiet red button at the foot of a form: "Delete entry" |
| `destructive` | The filled red answer to a question: "Delete note" |
| `ok`, `warn` | A confirming or cautionary action |

```tsx
<Button label="Save entry" onPress={save} />
<Button label="Delete entry" kind="danger" onPress={remove} />
<Button label="Add" size="sm" onPress={add} />
<Button label="Start timer" icon="play" onPress={start} />
```

`icon` sits before the label, in the label's colour. It is never read aloud: the label says it.

<!-- example: button-icons -->

A `md` button is at least 54 points high. A `sm` button is 40 high and at least 72 wide, and its tap area reaches 6 points past each edge, so it is still 52 points to tap. A `disabled` button is faded to 40%, takes no taps and is announced as disabled.

While its action is under way, pass `loading`. A spinner in the button's text colour stands where the words were, the button keeps its size so nothing beside it moves, it takes no taps, and a screen reader hears it as busy. With Reduce Motion on, the spinner is three still dots.

<!-- example: button-loading -->

```tsx
<Button label="Save plant" loading={saving} onPress={save} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The words on the button. |
| `onPress` | `() => void` | required | Called when the button is tapped. |
| `onLongPress` | `() => void` | none | Called when the button is pressed and held. |
| `kind` | `ButtonKind` | `'primary'` | Which of the kinds above the button is: `'primary' \| 'secondary' \| 'quiet' \| 'danger' \| 'destructive' \| 'ok' \| 'warn'`. |
| `size` | `'md' \| 'sm'` | `'md'` | `sm` is a smaller button, for a title row or the side of a card. |
| `disabled` | `boolean` | none | Fades the button, stops taps and tells a screen reader it is disabled. Not for Save. |
| `loading` | `boolean` | none | Shows a spinner in place of the words, at the same size, and stops taps. Announced as busy. |
| `icon` | `IconName` | none | A symbol before the label, in the label's colour (18 points, or 16 on a `sm` button). Never read aloud. |
| `accessibilityLabel` | `string` | none | What a screen reader says, when it should differ from `label`. |

**Do**
- Name it for what it does, in two or three words: "Save entry", "Add plant".
- Keep Save enabled. If something is missing, show a `FormError` when it is tapped.
- Use `loading` only for a wait the person can notice, such as a save sent over the network.

**Don't**
- Disable Save until a form is complete. People cannot tell why it does nothing.
- Write "OK", "Submit" or "Yes".

## MoreButton

A dashed, full-width row that invites more: "Add plant" under a list, "Log more" under a grid of blocks. The dashed outline says nothing is here yet, where a filled row would look like one more entry.

<!-- example: more-button -->

```tsx
<MoreButton label="Add plant" onPress={add} />
<MoreButton label="View more" icon="more" accessibilityLabel="View more notes" onPress={openAll} />
```

The badge holds a plus when the row adds something, and three dots (`icon="more"`) when it opens a list to look at.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The words on the row. |
| `onPress` | `() => void` | required | Called when the row is tapped. |
| `icon` | `'plus' \| 'more'` | `'plus'` | `more` draws three dots, for a row that opens a list rather than adds something. |
| `accessibilityLabel` | `string` | none | What a screen reader says, when it should say more than `label`. |

**Do** put it at the end of the list or grid it adds to. **Don't** use it for a screen's main action: that is the `primary` button.

## IconButton

A round button that shows only a picture. Its `label` is what a screen reader says, so name the action: "Close", never "X".

```tsx
<IconButton icon="close" label="Close" onPress={close} />
```

<!-- example: icon-buttons -->

It looks 40 points wide (`controlSize`) but its tap area reaches 8 points past each edge, so it is 56 to tap, past the 48-point minimum. A named icon is drawn at 16 points in ink; a picture of your own is drawn as given. Inside a `Block` the button switches to the surface colour so it stands out from the block.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `icon` | `IconName \| Exclude<ReactNode, string>` | required | A name from `ICONS`, or a picture of your own such as a `Chevron`. |
| `onPress` | `() => void` | required | Called when the button is tapped. |
| `label` | `string` | required | What a screen reader says: the action, such as "Close". |

**Do** name the action in the `label`: "Close", "Add plant". **Don't** name the picture: "X", "Plus".

## Icon and Chevron

Small pictures for actions and directions, drawn with the phone's own symbols: SF Symbols on iPhone, Material Symbols on Android and the web. They are decorative, so put the meaning in words or a label beside them. An area has its `Mark` instead.

<!-- example: icons -->

```tsx
<Icon name="calendar" />
<Chevron direction="right" />
```

`Chevron` points `left`, `right`, `up` or `down`. On Android and the web it uses Material's `chevron_left` and `chevron_right`, and `keyboard_arrow_up` and `keyboard_arrow_down`, drawn a little larger than `size` so it matches the iPhone's. `play`, `pause` and `stop` are drawn solid from plain shapes rather than symbols, so they look the same on both phones: Android's symbol font only has thin outlines of them, which are faint inside a button. Those three are hidden from screen readers.

### Icon names

`ICONS` holds one symbol per idea; `IconName` is any of its names:

`plus`, `close`, `check` (a tick in a circle), `tick`, `minus`, `trash`, `alert`, `edit`, `search`, `settings`, `share`, `info`, `bell`, `filter`, `more`, `camera`, `photo`, `link`, `lock`, `resize`, `profile`, `calendar`, `clock`, `timeline` (the same clock), `timer` (a stopwatch), `history` (a clock turning back), `note`, `up`, `down`, `same`, `play`, `pause`, `stop`, `sun`, `undo`, `offline`, `cloudOff` and `warning`.

A name that is not in `ICONS`, such as a typo or one from an older version, draws nothing, and in development logs a warning, rather than crashing the screen.

### Props

**Icon**

| Prop | Type | Default | Use |
|---|---|---|---|
| `name` | `IconName` | required | Which symbol to draw, by its name in `ICONS`. |
| `size` | `number` | `18` | The width and height, in points. |
| `tint` | `string` | none | A colour in place of the muted colour. |

**Chevron**

| Prop | Type | Default | Use |
|---|---|---|---|
| `direction` | `'left' \| 'right' \| 'down' \| 'up'` | `'right'` | Which way the arrow points. |
| `size` | `number` | `18` | The width and height, in points. |
| `tint` | `string` | none | A colour in place of the subtle colour. |

**Do** pick from `ICONS`, which holds one outlined symbol per idea that looks alike on both phones. **Don't** type a character such as "−" or "×" for an icon: Android may draw a hyphen.

To add an icon, add its SF Symbol and Material Symbol names to `ICONS` in `primitives.tsx`, check both look alike, and add it to the docs example.
