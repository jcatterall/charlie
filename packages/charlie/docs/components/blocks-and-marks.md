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

Muted text inside a block takes the colour made for blocks (`onBlockMuted`), so it still reads on the block and on its corner shape. Text inside wraps rather than being cut short, and the block grows to fit it.

**How a screen reader meets it.** What a block is depends on its handlers:

- With `onPress`, it is one button named by `label`.
- With only `onLongPress`, it can be pressed and held, but it is not called a button.
- With neither, it is a plain view, never a disabled button, so a screen reader does not call it "dimmed". Given a `label`, it is still one stop read by that label, which can carry figures a narrow block leaves off the screen ("Steps today: 4,200, goal 6,000"). Without a `label`, each piece of text inside is read on its own.

**Actions.** A screen reader cannot reach a button drawn inside a tappable block, and some people cannot make a long press. So `actions` offers each of those jobs in VoiceOver's and TalkBack's actions menu, named for what it does. Empty entries are skipped, so a job that only sometimes applies can be written inline:

```tsx
<Block area="feed" label="Feeds, 3 today" onPress={openFeeds} onLongPress={editCards}
  actions={[running && { label: 'Stop timer', onPress: stop }, { label: 'Edit cards', onPress: editCards }]}>
  …
</Block>
```

<!-- example: block-actions -->

**A thing with no picture.** `shape="dot"` is for something that has no picture of its own, such as an activity someone added without an icon. A block with it leaves its corner empty, and a `BlockTitle` given the same `shape` draws a plain dot before the name.

<!-- example: block-dot -->

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | required | The area whose block colour and shape the block takes. |
| `children` | `ReactNode` | required | The block's content. |
| `shape` | `Shape` | the area's own | The corner picture when it is not the area's own shape. `'dot'` leaves the corner empty. |
| `corner` | `boolean` | `true` | Draws the large shape in the corner. Turn it off for a block that carries a chart or a photo. |
| `soft` | `boolean` | none | The paler block, for a guess or a suggestion rather than a fact. |
| `outlined` | `boolean` | none | An ink outline, so a state such as "running" is not shown by colour alone. |
| `row` | `boolean` | none | Lays the children side by side. |
| `fill` | `boolean` | none | Fills the space its parent gives it, as a card in a grid does. |
| `width` | `DimensionValue` | none | A fixed width. |
| `minHeight` | `number` | none | The least height, in points. |
| `onPress` | `() => void` | none | Makes the block a button. Without it (and without `onLongPress`) the block is a plain view. |
| `onLongPress` | `() => void` | none | Called when the block is pressed and held. Offer the same job in `actions` too. |
| `delayLongPress` | `number` | React Native's 500 | How long a press is held before `onLongPress` is called, in milliseconds. |
| `label` | `string` | none | What a screen reader says for the whole block. Needed whenever `onPress` is given. On a block with no handler it makes the block one stop read by this label. |
| `hint` | `string` | none | A spoken line that says what a tap does. |
| `actions` | `(SpokenAction \| null \| undefined \| false)[]` | none | Jobs offered in a screen reader's actions menu, for a button inside the block or its long press. Each is `{ label, onPress }`. Empty entries are skipped. |

**Do**
- Use `ink` and `muted` text on a block. The corner shape is a deeper tone of the block, so text over it still reaches 4.5:1.
- Give a tappable block a `label` and, if useful, a `hint` ("Opens watering").

**Don't**
- Write text in the mark colour.
- Put a chart on a block. Charts stay on a plain `Card`, with a `MarkBadge` beside the title.

## spokenActions

`spokenActions(actions)` gives a view of your own the same screen-reader actions as `Block actions`. It returns the `accessibilityActions` and `onAccessibilityAction` props to spread on the view, or `null` when every entry is empty. Like `actions`, it skips `null`, `undefined` and `false`, so `[canEdit && { label: 'Edit', onPress: edit }]` works.

```tsx
<Pressable onPress={open} accessibilityRole="button" accessibilityLabel="Basil, watered 08:10"
  {...spokenActions([{ label: 'Water now', onPress: water }, canEdit && { label: 'Edit', onPress: edit }])}>
  …
</Pressable>
```

Each action is named and found by its `label`, so give the actions on one view different labels.

**Types:** `SpokenAction` is `{ label: string; onPress: () => void }`.

## BlockTitle

A block's first row: the area's shape at 18 points, the name, and room on the right for a small button or an arrow.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | required | The area whose shape sits before the title. |
| `title` | `string` | required | The block's name, in muted section text. It wraps rather than being cut short. |
| `shape` | `Shape` | the area's own | A picture in place of the area's own shape. `'dot'` draws a plain dot. |
| `right` | `ReactNode` | none | A small button or an arrow on the right. |

**Do** give the block's name in words, with one small button or an arrow on the right at most. **Don't** rely on the shape to name the block: it is decorative.

## Mark and MarkBadge

`Mark` is an area's shape alone, in the colour that reads on its block. `MarkBadge` is the shape on a small rounded square of its block colour: the area's badge in a list row, a card title or a toast. Both are decorative: the words beside them say what they are.

<!-- example: marks -->

```tsx
<Mark area="water" size={18} />
<MarkBadge area="water" />
```

`shape="dot"` draws a plain dot, three fifths of the size across, for a thing with no picture of its own, such as an activity a family gave no icon.

`shape` also takes an app's own white-on-clear PNG, or the name of a shape in the theme's `shapes`. A name that is neither a theme shape nor a built-in one draws a `pebble`, with a warning in development, rather than crashing.

`shapeImage(shape, shapes)` is the lookup `Mark` uses, for drawing a shape yourself: it returns the image for a shape name (a theme's own shape wins over a built-in one of the same name) and returns an image source as it is.

```tsx
const { shapes } = useTheme();
<Image source={shapeImage('leaf', shapes)} tintColor={tint} style={{ width: 24, height: 24 }} />
```

### Props

**Mark**

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | none | The area whose shape and colour to draw. |
| `shape` | `Shape` | the area's own | A shape in place of the area's own. Without an `area` it is `pebble`. `'dot'` is a plain dot, for a thing with no picture. |
| `size` | `number` | `20` | The width and height, in points. |
| `tint` | `string` | none | A colour in place of the area's mark colour. Without an `area` it is the muted colour. |
| `turn` | `number` | none | Turns the shape by this many degrees. A dot is not turned. |

**MarkBadge**

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | required | The area whose shape and block colour the badge takes. |
| `shape` | `Shape` | the area's own | A picture in place of the area's own shape. |
| `size` | `number` | `32` | The badge's width and height, in points. The shape inside is a little over half that. |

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

## PhotoTile and PhotoGrid

`PhotoTile` is a photo with its caption under it. The frame takes its shape from `aspect` before the photo arrives, so nothing moves when it does. `PhotoGrid` lays tiles out two to a row, and one to a row at very large text sizes.

<!-- example: photo-tiles -->

```tsx
<PhotoGrid>
  <PhotoTile source={{ uri: basil.photo }} title="Basil" subtitle="Sown 2 May" area="sow" onPress={open} />
  <PhotoTile source={null} title="Fern" subtitle="No photo yet" area="sow" onPress={open} />
</PhotoGrid>
```

A tile with `onPress` is a button at least 48 points tall, read by its `label` or else its title and subtitle. Without `onPress` it is a plain view read the same way, never a disabled button.

Behind the photo is a placeholder, seen while it loads, if it fails, and when `source` is `null`: with `area`, that area's block with its shape in the corner, as on a `Block`; otherwise the quiet fill. The caption is never laid over the photo, so it reads on any picture. The photo is drawn with React Native's own `Image`, so it needs no native module.

### Props

**PhotoTile**

| Prop | Type | Default | Use |
|---|---|---|---|
| `source` | `ImageSourcePropType \| null` | required | The photo: `{ uri }` or a bundled image. `null` draws the placeholder alone. |
| `title` | `RichText` | none | The caption's first line: a string, or runs with italic for a botanical name. Leave it out under a page whose own title names the photo, so the caption is only its `subtitle`, such as a credit. |
| `subtitle` | `RichText` | none | A muted second line, a string or runs. |
| `aspect` | `number` | `1` | The frame's width divided by its height: `1` is square, `4 / 3` landscape. |
| `area` | `Area` | none | The placeholder takes that area's block, with its shape in the corner. |
| `onPress` | `() => void` | none | Makes the tile a button. |
| `label` | `string` | none | What a screen reader says, in place of the title and subtitle. |
| `size` | `'md' \| 'lg'` | `'md'` | `lg` is for one photo across the page: a heading for its title and a larger corner shape. |

**PhotoGrid**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The `PhotoTile`s to lay out. |

**Do**
- Give every tile in a grid the same `aspect`, so the captions line up.
- Name the thing in the `title`: a screen reader skips the photo and reads the caption.

**Don't**
- Lay words over a photo.
- Use a photo as the only way to tell two things apart.
