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
| `shape` | A different corner picture |
| `row`, `fill`, `width`, `minHeight` | Layout inside a grid |

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | required | The area whose block colour and shape the block takes. |
| `children` | `ReactNode` | required | The block's content. |
| `shape` | `Shape` | none | The corner picture when it is not the area's own shape. |
| `corner` | `boolean` | `true` | Draws the large shape in the corner. Turn it off for a block that carries a chart or a photo. |
| `soft` | `boolean` | none | The paler block, for a guess or a suggestion rather than a fact. |
| `outlined` | `boolean` | none | An ink outline, so a state such as "running" is not shown by colour alone. |
| `row` | `boolean` | none | Lays the children side by side. |
| `fill` | `boolean` | none | Fills the space its parent gives it, as a card in a grid does. |
| `width` | `DimensionValue` | none | A fixed width. |
| `minHeight` | `number` | none | The least height, in points. |
| `onPress` | `() => void` | none | Makes the block a button. |
| `onLongPress` | `() => void` | none | Called when the block is pressed and held. |
| `delayLongPress` | `number` | none | How long a press is held before `onLongPress` is called, in milliseconds. |
| `label` | `string` | none | What a screen reader says. Needed whenever `onPress` is given. |
| `hint` | `string` | none | A spoken line that says what a tap does. |

**Do**
- Use `ink` and `muted` text on a block. The corner shape is a deeper tone of the block, so text over it still reaches 4.5:1.
- Give a tappable block a `label` and, if useful, a `hint` ("Opens watering").

**Don't**
- Write text in the mark colour.
- Put a chart on a block. Charts stay on a plain `Card`, with a `MarkBadge` beside the title.

## BlockTitle

A block's first row: the area's shape at 18 points, the name, and room on the right for a small button or an arrow.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | required | The area whose shape sits before the title. |
| `title` | `string` | required | The block's name. |
| `shape` | `Shape` | none | A picture in place of the area's own shape. |
| `right` | `ReactNode` | none | A small button or an arrow on the right. |

**Do** give the block's name in words, with one small button or an arrow on the right at most. **Don't** rely on the shape to name the block: it is decorative.

## Mark and MarkBadge

`Mark` is an area's shape alone, in the colour that reads on its block. `MarkBadge` is the shape on a small rounded square of its block colour: the area's badge in a list row, a card title or a toast. Both are decorative: the words beside them say what they are.

<!-- example: marks -->

```tsx
<Mark area="water" size={18} />
<MarkBadge area="water" />
```

### Props

**Mark**

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | none | The area whose shape and colour to draw. |
| `shape` | `Shape` | none | A shape in place of the area's own. Without an `area` it is `pebble`. |
| `size` | `number` | `20` | The width and height, in points. |
| `tint` | `string` | none | A colour in place of the area's mark colour. Without an `area` it is the muted colour. |
| `turn` | `number` | none | Turns the shape by this many degrees. |

**MarkBadge**

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | required | The area whose shape and block colour the badge takes. |
| `shape` | `Shape` | none | A picture in place of the area's own shape. |
| `size` | `number` | `32` | The badge's width and height, in points. |

**Do** put the area's name in words beside a mark or a badge. **Don't** use a shape alone to say which area something belongs to: a screen reader skips it.

## Tag

A small label that marks something, such as "New" or "Due". Words, never a coloured dot alone. With `area` it takes that area's block.

<!-- example: tags -->

```tsx
<Tag label="New" />
<Tag label="Due" area="water" />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The word or two the tag shows. |
| `area` | `Area` | none | Fills the tag with that area's block colour. |

**Do** keep a tag to a word or two: "New", "Due". **Don't** mark something with a coloured dot alone.
