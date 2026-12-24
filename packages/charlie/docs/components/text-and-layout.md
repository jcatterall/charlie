# Text and layout

These components set words on screen and space things out: `Text` for all words, `Stack`, `Row` and `Grow` for gaps, `Card` for a plain surface, and `Hint` and `Divider` for quiet lines.

## Text

`Text` draws every word in an app. `variant` sets the size and typeface, `tone` sets the colour, and `weight` picks a bolder or lighter font file in the same typeface.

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
| `tone` | `Tone` | `'ink'` | The colour: `ink`, `muted`, `subtle`, `ok`, `warn`, `accent`, `danger`, `onPrimary` or `onBar`. Inside a `Block`, `muted` uses the block's own muted colour. |
| `weight` | `TextWeight`: `'400' \| '500' \| '600' \| '700'` | the variant's own | A bolder or lighter font file in the variant's typeface. |
| `align` | `'left' \| 'center' \| 'right'` | none | Which side the text lines up on. |
| `children` | `ReactNode \| RichText` | none | The words. `RichText` runs set some words in italic (see below). |
| `ref` | `Ref` to React Native's `Text` | none | A ref to the text view, for example to move a screen reader to a heading. |

Other React Native `Text` props, such as `accessibilityRole`, pass through. `Text` sets no `numberOfLines` and never limits how far the phone's text size setting scales it. By default it wraps and grows with the reader's setting. A length of time written "14h 37m" stays on one line: the space inside it does not break.

### Italic, for botanical names

A plant's genus and species are set in italic, and the cultivar, in quotes, stays upright: *Rosa* 'Compassion'. To do this, pass the line as `RichText`: a string, or an array of runs. `Text` accepts it, and so does any prop typed `RichText`: `GroupRow` `title` and `subtitle`, `ListRow` `label`, `PhotoTile` `title` and `subtitle`, and `Header` `subtitle`.

```tsx
const rosa: RichText = [{ text: 'Rosa', italic: true }, { text: " 'Compassion'" }];

<GroupRow title="Climbing rose 'Compassion'" subtitle={rosa} onPress={open} />
<Text variant="secondary" tone="muted">{rosa}</Text>
```

<!-- example: text-italic -->

- An italic run uses the italic file for the line's weight, from the theme's `fonts.italic` (Figtree Italic by default, in `fontFiles`).
- A theme with no italic files, or a run in the display face, gets the upright file slanted.
- The runs are parts of one line, so they wrap together and a screen reader hears plain words. `plainText(rosa)` returns the same words, for a label of your own.
- Use italic only for botanical names and titles of works, never for emphasis.

**Types**: `RichText` is `string | readonly TextRun[]`, and `TextRun` is `{ text: string; italic?: boolean }`.

**Do**
- Use `tone="muted"` for secondary text. Inside a `Block` it picks the block's muted colour on its own.
- Let text wrap, so its container grows.
- Use `variant="number"` for figures that change, so the digits do not shift sideways.

**Don't**
- Set `fontSize`, `fontWeight` or a colour in a style.
- Cut text off with `numberOfLines` and an ellipsis. For a line on a card, spread `useOneLine()` instead (see below).
- Use `subtle` for text people read. It does not reach 4.5:1 contrast.

### oneLine, for a line on a card of fixed height

`oneLine` is a set of props to spread onto a `Text`: `{ numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.7 }`. The line stays on one line and shrinks, down to 70% of its size, so the card never grows and no word is cut off. Write the line short enough to fit at full size on most phones; the shrinking is for narrow ones.

Use `useOneLine()` (below) rather than `oneLine` itself, because it also lets the line wrap at the largest text sizes.

## Stack, Row and Grow

`Stack` puts its children in a column, and `Row` puts them side by side, with even gaps between them. `Grow` takes the rest of a row's width, for example a field beside a button.

```tsx
<Stack gap="sm">
  <Text variant="heading">Shopping list</Text>
  <Row>
    <Grow><TextField title="Item" value={item} onChange={setItem} /></Grow>
    <Button label="Add" size="sm" onPress={addItem} />
  </Row>
</Stack>
```

`Stack grow` fills the height it is given. A `Grow` inside it then pushes whatever follows to the bottom of the screen.

### Props

**Stack**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | What to put in a column. |
| `gap` | `Space` | `'md'` | The gap between children: `xxs`, `xs`, `sm`, `md`, `lg`, `xl` or `xxl`. |
| `align` | `ViewStyle['alignItems']` | none | How children line up across the column. |
| `grow` | `boolean` | none | Fills the height the stack is given. |
| `style` | `StyleProp<ViewStyle>` | none | Extra layout styles for the container. |

**Row**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | What to put side by side. |
| `gap` | `Space` | `'md'` | The gap between children, by the same names as `Stack`. |
| `align` | `ViewStyle['alignItems']` | `'center'` | How children line up from top to bottom. |
| `wrap` | `boolean` | none | Lets children wrap onto more rows. |
| `style` | `StyleProp<ViewStyle>` | none | Extra layout styles for the container. |

**Grow**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | What takes the rest of the row's width. |

**Do** set the space between things with `gap`, by name. **Don't** space children apart with margins of your own.

## Card

A card is a plain surface for mixed content, such as a chart or a few lines about one thing. With `onPress` it becomes a button and needs a `label`.

<!-- example: card -->

```tsx
<Card onPress={openRecipe} label="Open Tomato soup">
  <Text variant="bodyStrong">Tomato soup</Text>
  <Text tone="muted">40 min · Serves 4</Text>
</Card>
```

Use a `Card` for charts and mixed content. Use a `Block` for something in an area's colour.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | none | The card's content. |
| `onPress` | `() => void` | none | Makes the card a button. |
| `label` | `string` | none | What a screen reader says. Needed whenever `onPress` is given. |
| `hint` | `string` | none | A spoken line that says what a tap does. |
| `fill` | `boolean` | none | Fills the space its parent gives it, as a card in a grid does. |
| `center` | `boolean` | none | Centres the content, for a single value that stands out. |
| `padded` | `boolean` | `true` | Turn it off for content that runs to the edges, such as a photo or a list. |
| `tone` | `'surface' \| 'fill'` | `'surface'` | `fill` is a quieter panel in the page's own colours, for a block of text set apart. |
| `outlined` | `boolean` | none | Draws a thin line round the edge, for something set aside or already dealt with. |
| `elevation` | `'none' \| 'card' \| 'float'` | `'card'` | The theme's shadow step. `none` keeps a card flat in a theme whose cards have shadows. |
| `style` | `StyleProp<ViewStyle>` | none | Extra styles for the card's view. |
| `ref` | `Ref<ViewInstance>` | none | A ref to the card's view. |

Other view props, such as `testID`, `onLayout` and accessibility props, pass through to the card's view.

<!-- example: card-options -->

## Hint

A hint is the muted line under a control, or at the end of a section, that says what the control does or what follows from it. It is read as plain text.

```tsx
<SwitchRow label="Reminders" value={on} onChange={setOn} />
<Hint>A notification when a plant is due, once a day at most.</Hint>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The words. |

**Do** keep it to one or two short sentences. **Don't** use it for an error (use `FormError`) or for a value (use a `ListRow`).

## Divider

A divider is a thin line across the page, with an optional short word in the middle, such as "or" between two ways to do one thing.

```tsx
<Button label="Take photo" onPress={takePhoto} />
<Divider label="or" />
<Button label="Choose from library" kind="secondary" onPress={pickPhoto} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | none | A short word in the middle of the line. |

**Do** keep the label to one short word, such as "or". **Don't** put a divider between the rows of a list: a `ListGroup` draws its own lines.

## useStacked, useOneLine, useTextScale and STACK_SCALE

At 1.6 times the usual text size or more, parts that sit side by side would break mid-word, so they stack instead. `STACK_SCALE` holds that size, `1.6`.

- **`useStacked()`** returns `true` once the phone's text size reaches `STACK_SCALE`. At that size `Segmented`, `ListRow`, `TimelineItem` and `FigureCard` stack their parts, and `PhotoGrid` shows one photo to a row. Use it in your own components for the same reason.
- **`useOneLine()`** returns `oneLine` at usual sizes and `null` at the largest. At the largest sizes even a line shrunk to 70% would not fit and would be cut off, so the line wraps and the card grows.
- **`useTextScale(cap)`** returns the phone's text size as a multiple of the usual one, up to `cap`. Use it for a shape drawn round a letter or a figure, so the shape grows with it, and give the text the same limit as `maxFontSizeMultiplier`.

```tsx
const stacked = useStacked();
return <View style={{ flexDirection: stacked ? 'column' : 'row', gap: space.sm }}>{time}{entry}</View>;
```

```tsx
const fit = useOneLine();
<Text variant="number" {...fit}>{figure}</Text>
```

Spreading `null` adds nothing, so `{...fit}` is safe at every size.

**Do** stack parts at large text sizes. **Don't** cap text scaling to keep a row on one line.
