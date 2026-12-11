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

**Do**
- Name it for what it does, in two or three words: "Save entry", "Add plant".
- Keep Save enabled. If something is missing, show a `FormError` when it is tapped.

**Don't**
- Disable Save until a form is complete. People cannot tell why it does nothing.
- Write "OK", "Submit" or "Yes".

## IconButton

A round button that shows only a picture. Its `label` is what a screen reader says, so name the action: "Close", never "X".

```tsx
<IconButton icon="close" label="Close" onPress={close} />
```

It looks 40 points wide but its tap area is 56, past the 48-point minimum. Inside a `Block` it switches to the surface colour so it stands out from the block.

## Icon and Chevron

Small pictures for actions and directions, drawn with the phone's own symbols: SF Symbols on iPhone, Material Symbols on Android and the web. They are decorative, so put the meaning in words or a label beside them. An area has its `Mark` instead.

<!-- example: icons -->

```tsx
<Icon name="calendar" />
<Chevron direction="right" />
```

`Chevron` points `left`, `right`, `up` or `down`. `play`, `pause` and `stop` are drawn solid from plain shapes rather than symbols, so they look the same on both phones: Android's symbol font only has thin outlines of them, which are faint inside a button.

**Do** pick from `ICONS`, which holds one outlined symbol per idea that looks alike on both phones. **Don't** type a character such as "−" or "×" for an icon: Android may draw a hyphen.

To add an icon, add its SF Symbol and Material Symbol names to `ICONS` in `primitives.tsx`, check both look alike, and add it to the docs example.
