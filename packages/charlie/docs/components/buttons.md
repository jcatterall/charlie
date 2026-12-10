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
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The words on the button. |
| `onPress` | `() => void` | required | Called when the button is tapped. |
| `onLongPress` | `() => void` | none | Called when the button is pressed and held. |
| `kind` | `ButtonKind` | `'primary'` | Which of the kinds above the button is. |
| `size` | `'md' \| 'sm'` | `'md'` | `sm` is a smaller button, for a title row or the side of a card. |
| `disabled` | `boolean` | none | Dims the button and stops taps. Not for Save. |
| `accessibilityLabel` | `string` | none | What a screen reader says, when it should differ from `label`. |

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
