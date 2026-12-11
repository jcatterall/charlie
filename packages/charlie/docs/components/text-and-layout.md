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
| `tone` | `Tone` | `'ink'` | The colour: `ink`, `muted`, `subtle`, `ok`, `warn`, `accent`, `danger` or `onPrimary`. |
| `weight` | `'400' \| '500' \| '600' \| '700'` | none | A bolder or lighter file within the variant's own typeface. |
| `align` | `'left' \| 'center' \| 'right'` | none | Which side the text lines up on. |
| `children` | `ReactNode \| RichText` | none | The words. `RichText` runs set some of them in italic (below). |

Other React Native `Text` props, such as `accessibilityRole`, pass through.

### Italic, for botanical names

A plant's genus and species are set in italic; the cultivar, in quotes, stays upright. Pass the line as `RichText`, a string or an array of runs, to `Text` or to any component prop typed `RichText` (`GroupRow` `title` and `subtitle`, `ListRow` `label`, `PhotoTile` `title` and `subtitle`, `Header` `subtitle`):

```tsx
const rosa: RichText = [{ text: 'Rosa', italic: true }, { text: " 'Compassion'" }];

<GroupRow title="Climbing rose 'Compassion'" subtitle={rosa} onPress={open} />
<Text variant="secondary" tone="muted">{rosa}</Text>
```

An italic run takes the italic file for the line's weight, from the theme's `fonts.italic` (Figtree Italic by default, in `fontFiles`). A theme without italic files, and a run in the display face, gets the upright file slanted. The runs are spans of one line, so they wrap together and a screen reader hears plain words; `plainText(rosa)` gives the same words for a label of your own. Italic is for botanical names and titles of works, never for emphasis.

**Do**
- Use `tone="muted"` for secondary text. Inside a `Block` it picks the colour made for blocks by itself.
- Let text wrap. Its container grows.
- Use `variant="number"` for figures that change, so digits do not shift sideways.

**Don't**
- Set `fontSize`, `fontWeight` or a colour in a style.
- Cut text off with `numberOfLines` and an ellipsis. For a line on a card, spread `useOneLine()` instead: it shrinks a little to fit at usual sizes, wraps at the largest, and is never cut.
- Use `subtle` for reading text. It does not reach 4.5:1.

### The largest text sizes

At 1.6 times the normal text size or more (`STACK_SCALE`), parts that sit side by side break mid-word, so they stack instead. `useStacked()` is true there; `Segmented` and `ListRow` already use it. `useOneLine()` is `oneLine` at usual sizes and nothing at the largest, where even shrunk text would not fit a card, so the line wraps and the card grows.

```tsx
const fit = useOneLine();
<Text variant="number" {...fit}>{figure}</Text>
```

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

## useStacked

True once the phone's text size is 1.6 times the usual or larger. A component that sets text side by side reads it and stacks instead, so nothing is squeezed into a column too narrow to read. `TimelineItem` and `FigureCard` do this already; use it in an app's own components for the same reason.

```tsx
const stacked = useStacked();
return <View style={{ flexDirection: stacked ? 'column' : 'row', gap: space.sm }}>{time}{entry}</View>;
```

**Do** stack at large sizes. **Don't** cap text scaling to keep a row on one line.
