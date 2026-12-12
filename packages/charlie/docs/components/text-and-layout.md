# Text and layout

## Text

All text. `variant` sets the size and typeface, `tone` the colour, `weight` a bolder or lighter file within the same typeface.

<!-- example: text-variants -->

```tsx
<Text variant="heading">Basil</Text>
<Text tone="muted">Watered 2 days ago</Text>
<Text variant="number">14</Text>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `variant` | `TypeVariant` | `'body'` | The size and typeface: `title`, `heading`, `body`, `bodyStrong`, `secondary`, `section`, `caption`, `axis`, `number`, `timer` or `display`. |
| `tone` | `Tone` | `'ink'` | The colour: `ink`, `muted`, `subtle`, `ok`, `warn`, `accent`, `danger`, `onPrimary` or `onBar`. Inside a `Block`, `muted` takes the block's own muted colour. |
| `weight` | `TextWeight`: `'400' \| '500' \| '600' \| '700'` | the variant's own | A bolder or lighter file within the variant's own typeface. |
| `align` | `'left' \| 'center' \| 'right'` | none | Which side the text lines up on. |
| `children` | `ReactNode \| RichText` | none | The words. `RichText` runs set some of them in italic (below). |
| `ref` | `Ref` to React Native's `Text` | none | A ref to the text view, for example to move a screen reader to a heading. |

Other React Native `Text` props, such as `accessibilityRole`, pass through. `Text` sets no `numberOfLines` and never limits how far the phone's text size scales it, so by default it wraps and grows with the reader's setting.

### Italic, for botanical names

A plant's genus and species are set in italic; the cultivar, in quotes, stays upright. Pass the line as `RichText`, a string or an array of runs, to `Text` or to any component prop typed `RichText` (`GroupRow` `title` and `subtitle`, `ListRow` `label`, `PhotoTile` `title` and `subtitle`, `Header` `subtitle`):

```tsx
const rosa: RichText = [{ text: 'Rosa', italic: true }, { text: " 'Compassion'" }];

<GroupRow title="Climbing rose 'Compassion'" subtitle={rosa} onPress={open} />
<Text variant="secondary" tone="muted">{rosa}</Text>
```

<!-- example: text-italic -->

An italic run takes the italic file for the line's weight, from the theme's `fonts.italic` (Figtree Italic by default, in `fontFiles`). A theme without italic files, and a run in the display face, gets the upright file slanted. The runs are spans of one line, so they wrap together and a screen reader hears plain words; `plainText(rosa)` gives the same words for a label of your own. Italic is for botanical names and titles of works, never for emphasis.

**Types**: `RichText` is `string | readonly TextRun[]`, and `TextRun` is `{ text: string; italic?: boolean }`.

**Do**
- Use `tone="muted"` for secondary text. Inside a `Block` it picks the colour made for blocks by itself.
- Let text wrap. Its container grows.
- Use `variant="number"` for figures that change, so digits do not shift sideways.

**Don't**
- Set `fontSize`, `fontWeight` or a colour in a style.
- Cut text off with `numberOfLines` and an ellipsis. For a line on a card, spread `useOneLine()` instead: it shrinks a little to fit at usual sizes, wraps at the largest, and is never cut.
- Use `subtle` for reading text. It does not reach 4.5:1.

### oneLine, for a line on a card of fixed height

`oneLine` is a set of props to spread onto a `Text`: `{ numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.7 }`. The line stays on one line and shrinks, down to 70% of its size, so the card never grows and no word is cut off. Write the line short enough to fit at full size on most phones; the shrinking is for narrow ones.

Prefer `useOneLine()` (below), which also lets the line wrap at the largest text sizes.

## Stack, Row and Grow

Even gaps between children, vertical or horizontal. `Grow` takes the rest of a row's width.

```tsx
<Stack gap="sm">
  <Text variant="heading">Today</Text>
  <Row>
    <Grow><TextField title="Name" value={name} onChange={setName} /></Grow>
    <Button label="Add" size="sm" onPress={add} />
  </Row>
</Stack>
```

`Stack grow` fills the height it is given, so a `Grow` inside it pushes what follows to the bottom of the screen.

### Props

**Stack**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | What to stack. |
| `gap` | `Space` | `'md'` | The gap between children: `xxs`, `xs`, `sm`, `md`, `lg`, `xl` or `xxl`. |
| `align` | `ViewStyle['alignItems']` | none | How children line up across the stack. |
| `grow` | `boolean` | none | Fills the height the stack is given. |
| `style` | `StyleProp<ViewStyle>` | none | Extra layout styles for the container. |

**Row**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | What to lay side by side. |
| `gap` | `Space` | `'md'` | The gap between children, by the same names. |
| `align` | `ViewStyle['alignItems']` | `'center'` | How children line up from top to bottom. |
| `wrap` | `boolean` | none | Lets children wrap onto more rows. |
| `style` | `StyleProp<ViewStyle>` | none | Extra layout styles for the container. |

**Grow**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | What takes the rest of the row's width. |

**Do** set the space between things with `gap`, by name. **Don't** space children apart with margins of your own.

## Card

A plain surface for mixed content. With `onPress` it is a button and needs a `label`.

<!-- example: card -->

```tsx
<Card onPress={open} label="Open Basil">
  <Text variant="bodyStrong">Basil</Text>
  <Text tone="muted">Kitchen window</Text>
</Card>
```

**Do** use a `Card` for charts and mixed content. **Don't** fill a card with an area colour: that is a `Block`.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | none | The card's content. |
| `onPress` | `() => void` | none | Makes the card a button. |
| `label` | `string` | none | What a screen reader says. Needed whenever `onPress` is given. |
| `hint` | `string` | none | A spoken line that says what a tap does. |
| `fill` | `boolean` | none | Fills the space its parent gives it, as a card in a grid does. |
| `center` | `boolean` | none | Centres the content, for a single standout value. |
| `padded` | `boolean` | `true` | Turn off for content that runs to the edges, such as a photo or a list. |
| `tone` | `'surface' \| 'fill'` | `'surface'` | `fill` is a quieter panel in the page's own tones, for a block of text set apart. |
| `outlined` | `boolean` | none | A hairline round the edge, for something set aside or already dealt with. |
| `elevation` | `'none' \| 'card' \| 'float'` | `'card'` | The theme's shadow step; `none` keeps a card flat in a theme whose cards have shadows. |
| `style` | `StyleProp<ViewStyle>` | none | Extra styles for the card's view. |
| `ref` | `Ref<ViewInstance>` | none | A ref to the card's view. |

Other view props, such as `testID`, `onLayout` and accessibility props, and a `ref` pass through to the card's view.

<!-- example: card-options -->

## Hint

The quiet line under a control, or at the end of a section, that says what it does or what follows from it. It is muted secondary text, read as plain text.

```tsx
<SwitchRow label="Reminders" value={on} onChange={setOn} />
<Hint>A notification when a plant is due, once a day at most.</Hint>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The words. |

**Do** keep it to one or two short sentences. **Don't** use it for an error, which is `FormError`, or for a value, which is a `ListRow`.

## Divider

A thin rule, optionally with a short word in the middle, such as "or" between two ways to do one thing.

```tsx
<Divider label="or" />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | none | A short word in the middle of the rule. |

**Do** keep the label to one short word, such as "or". **Don't** draw a divider between the rows of a list: a `ListGroup` draws its own lines.

## useStacked, useOneLine and STACK_SCALE

At 1.6 times the normal text size or more (`STACK_SCALE`, which is `1.6`), parts that sit side by side break mid-word, so they stack instead.

- **`useStacked()`** is true once the phone's text size reaches `STACK_SCALE`. `Segmented`, `ListRow`, `TimelineItem` and `FigureCard` stack their parts there, and `PhotoGrid` shows one photo to a row. Use it in an app's own components for the same reason.
- **`useOneLine()`** returns `oneLine` at usual sizes and `null` at the largest. There even a line shrunk to 70% would not fit a card and would be cut off, so it wraps and the card grows.

```tsx
const stacked = useStacked();
return <View style={{ flexDirection: stacked ? 'column' : 'row', gap: space.sm }}>{time}{entry}</View>;
```

```tsx
const fit = useOneLine();
<Text variant="number" {...fit}>{figure}</Text>
```

Spreading `null` adds nothing, so `{...fit}` is safe at every size.

**Do** stack at large sizes. **Don't** cap text scaling to keep a row on one line.
