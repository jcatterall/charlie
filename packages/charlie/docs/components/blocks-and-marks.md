# Blocks and marks

## Block

A card filled with its area's block colour, with the area's shape large in the bottom-right corner, cut off by the edge. Blocks are for things you tap or glance at: a summary card, a figure, the top of a form.

<!-- example: blocks -->

```tsx
<Block area="water" label="Watering" hint="Opens watering" onPress={open}>
  <BlockTitle area="water" title="Watering" right={<Button label="Log" size="sm" onPress={log} />} />
  <Text variant="number">3</Text>
  <Text tone="muted">Due today</Text>
</Block>
```

| Prop | Does |
|---|---|
| `soft` | The paler block, for a guess or a suggestion rather than a fact |
| `outlined` | An ink outline, so a state such as "running" is not shown by colour alone |
| `corner={false}` | Leaves the corner shape out, for a block that carries a chart or photo |
| `shape` | A different corner picture. `dot`, for a thing with no picture, leaves the corner empty |
| `row`, `fill`, `width`, `minHeight` | Layout inside a grid |
| `actions` | Jobs a screen reader offers on the block, such as a button drawn inside it or what its long press does: `[{ label: 'Start timer', onPress: start }]`. A screen reader cannot reach a button inside a tappable block, and some people cannot make a long press |

**Do**
- Use `ink` and `muted` text on a block. The corner shape is a deeper tone of the block, so text over it still reaches 4.5:1.
- Give a tappable block a `label` and, if useful, a `hint` ("Opens watering").

**Don't**
- Write text in the mark colour.
- Put a chart on a block. Charts stay on a plain `Card`, with a `MarkBadge` beside the title.

## BlockTitle

A block's first row: the area's shape at 18 points, the name, and room on the right for a small button or an arrow.

## Mark and MarkBadge

`Mark` is an area's shape alone, in the colour that reads on its block. `MarkBadge` is the shape on a small rounded square of its block colour: the area's badge in a list row, a card title or a toast. Both are decorative: the words beside them say what they are.

<!-- example: marks -->

```tsx
<Mark area="water" size={18} />
<MarkBadge area="water" />
```

`shape="dot"` draws a plain dot, three fifths of the size across, for a thing with no picture of its own, such as an activity a family gave no icon.

`spokenActions(actions)` gives any view of your own the same screen-reader actions as `Block actions`.

## Tag

A small label that marks something, such as "New" or "Due". Words, never a coloured dot alone. With `area` it takes that area's block.

<!-- example: tags -->

```tsx
<Tag label="New" />
<Tag label="Due" area="water" />
```
