# Text and layout

## Text

All text. `variant` sets the size and typeface, `tone` the colour, `weight` a bolder or lighter file within the same typeface.

<!-- example: text-variants -->

```tsx
<Text variant="heading">Basil</Text>
<Text tone="muted">Watered 2 days ago</Text>
<Text variant="number">14</Text>
```

**Do**
- Use `tone="muted"` for secondary text. Inside a `Block` it picks the colour made for blocks by itself.
- Let text wrap. Its container grows.
- Use `variant="number"` for figures that change, so digits do not shift sideways.

**Don't**
- Set `fontSize`, `fontWeight` or a colour in a style.
- Cut text off with `numberOfLines` and an ellipsis. For a line on a fixed-height card, spread `oneLine` instead: it shrinks a little to fit and is never cut.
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

| Prop | Default | Use |
|---|---|---|
| `padded` | `true` | Turn off for content that runs to the edges, such as a photo or a list. |
| `tone` | `surface` | `fill` is a quieter panel in the page's own tones, for a block of text set apart. |
| `outlined` | `false` | A hairline round the edge, for something set aside or already dealt with. |
| `elevation` | `card` | The theme's shadow step; `none` keeps a card flat in a theme whose cards have shadows. |

Other view props, such as `testID`, `onLayout` and accessibility props, and a `ref` pass through to the card's view.

<!-- example: card-options -->

## Divider

A thin rule, optionally with a short word in the middle, such as "or" between two ways to do one thing.

```tsx
<Divider label="or" />
```
