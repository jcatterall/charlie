# Blocks and marks

Blocks, marks, tags and photo tiles show which area something belongs to, using the area's colour and shape. An [area](../areas-and-shapes.md) is one kind of thing your app shows, such as watering.

## Block

A `Block` is a card filled with its area's colour, with the area's shape large in the corner. Use it for something to tap or glance at, such as one figure.

<!-- example: blocks -->

```tsx
<Block
  area="water"
  label="Watering, 3 plants due today"
  hint="Opens watering"
  onPress={openWatering}>
  <BlockTitle area="water" title="Watering" />
  <Text variant="number">3</Text>
  <Text tone="muted">Due today</Text>
</Block>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | required | The area whose block colour and shape the block uses. |
| `children` | `ReactNode` | required | The block's content. |
| `shape` | `Shape` | the area's own | A different corner shape. `'dot'` leaves the corner empty. |
| `corner` | `boolean` | `true` | Draws the large corner shape. Turn it off for a block that holds a chart or a photo. |
| `soft` | `boolean` | none | Uses the paler block colour, for a guess or a suggestion rather than a fact. |
| `outlined` | `boolean` | none | Adds an ink outline, so a state such as "running" is not shown by colour alone. |
| `row` | `boolean` | none | Lays the children side by side. |
| `fill` | `boolean` | none | Fills the space its parent gives it, as a card in a grid does. |
| `width` | `DimensionValue` | none | A fixed width. |
| `minHeight` | `number` | none | The smallest height, in points. |
| `onPress` | `() => void` | none | Makes the block a button. Without it or `onLongPress`, the block is a plain view. |
| `onLongPress` | `() => void` | none | Called on press and hold. Offer the same job in `actions` too. |
| `delayLongPress` | `number` | React Native's 500 | How long, in milliseconds, a press is held before `onLongPress` runs. |
| `label` | `string` | none | What a screen reader says for the whole block. Needed whenever `onPress` is set. On a block with no handler, it makes the block one stop read by this label. |
| `hint` | `string` | none | A spoken line that says what a tap does. |
| `actions` | `(SpokenAction \| null \| undefined \| false)[]` | none | Jobs in the screen reader's actions menu, for a button inside the block or its long press. Each is `{ label, onPress }`. Empty entries are skipped. |

**Do**
- Use `ink` and `muted` text on a block. Both stay readable over the corner shape.
- Give a tappable block a `label`, and a `hint` when it helps: "Opens watering".

**Don't**
- Write text in the mark colour.
- Put a chart, a form or mixed content on a block. Those go on a plain `Card`.

### Actions for a screen reader

A screen reader cannot reach a button inside a tappable block, and some people cannot long-press. List those jobs in `actions` too:

```tsx
<Block
  area="water"
  label="Watering, 3 due today"
  onPress={openWatering}
  onLongPress={editCards}
  actions={[
    timerRunning && { label: 'Stop timer', onPress: stopTimer },
    { label: 'Edit cards', onPress: editCards },
  ]}>
  …
</Block>
```

<!-- example: block-actions -->

### A thing with no picture

Use `shape="dot"` for something with no picture of its own, such as a task added without an icon. Give the `BlockTitle` the same `shape`.

<!-- example: block-dot -->

### Good to know

- **With `onPress`**, a block is one button, named by `label`.
- **With only `onLongPress`**, it is not announced as a button.
- **Without a handler**, a `label` makes it one stop read by that label. With no `label`, each piece of text is read on its own.
- **Text wraps**, and the block grows to fit it.

## BlockTitle

`BlockTitle` is a block's first row: the area's shape, the name, and room on the right for a small button or an arrow.

<!-- example: block-title -->

```tsx
<BlockTitle area="sun" title="Sunlight" right={<Chevron />} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | required | The area whose shape sits before the title. |
| `title` | `string` | required | The block's name, in muted section text. It wraps rather than being cut short. |
| `shape` | `Shape` | the area's own | A different shape before the title. `'dot'` draws a plain dot. |
| `right` | `ReactNode` | none | A small button or an arrow on the right. |

**Do**
- Name the block in words, with at most one small button or arrow on the right.

**Don't**
- Rely on the shape to name the block: it is decorative.

## Mark and MarkBadge

`Mark` draws an area's shape on its own. `MarkBadge` draws it on a small rounded square of the area's colour, for a row or a card's title.

<!-- example: mark -->

```tsx
<Mark area="water" size={18} />
<MarkBadge area="water" />
```

### Props

**Mark**

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | none | The area whose shape and colour to draw. |
| `shape` | `Shape` | the area's own | A different shape. Without an `area` it is `pebble`. `'dot'` is a plain dot, for a thing with no picture. |
| `size` | `number` | `20` | The width and height, in points. |
| `tint` | `string` | none | A colour in place of the area's mark colour. Without an `area`, the default is the muted colour. |
| `turn` | `number` | none | Turns the shape by this many degrees. A dot is not turned. |

**MarkBadge**

| Prop | Type | Default | Use |
|---|---|---|---|
| `area` | `Area` | required | The area whose shape and block colour the badge uses. |
| `shape` | `Shape` | the area's own | A different shape. |
| `size` | `number` | `32` | The badge's width and height, in points. The shape inside is a little over half that. |

**Do**
- Put the area's name in words beside a mark or badge.

**Don't**
- Use a shape alone to say which area something belongs to: a screen reader skips it.

### Good to know

- **`shape`** also takes your own white-on-clear PNG, or the name of a shape in the theme's `shapes`.
- **An unknown name** draws a `pebble`, with a warning in development.
- **`shapeImage(shape, shapes)`** returns the image for a shape name, to draw one yourself. A theme's shape wins over a built-in one with the same name.

```tsx
const { shapes } = useTheme();

<Image
  source={shapeImage('leaf', shapes)}
  tintColor={tint}
  style={{ width: 24, height: 24 }}
/>
```

## Tag

A `Tag` is a small word that marks something, such as "New" or "Due". With `area`, it uses that area's block colour.

<!-- example: tags -->

```tsx
<GroupRow
  area="water"
  title="Basil"
  subtitle="Kitchen window"
  trailing={<Tag label="Due" area="water" />}
  onPress={openBasil}
/>
<Tag label="New" />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The word or two the tag shows. |
| `area` | `Area` | none | Fills the tag with that area's block colour. |

**Do**
- Keep a tag to a word or two: "New", "Due".

**Don't**
- Mark something with a coloured dot alone.

## PhotoTile and PhotoGrid

`PhotoTile` is a photo with its caption under it. `PhotoGrid` lays tiles out two to a row, and one to a row at very large text sizes.

<!-- example: photo-tiles -->

```tsx
<PhotoGrid>
  <PhotoTile
    source={{ uri: basil.photoUri }}
    title="Basil"
    subtitle="Sown 2 May"
    area="sow"
    onPress={() => openPlant(basil.id)}
  />
  <PhotoTile
    source={null}
    title="Fern"
    subtitle="No photo yet"
    area="sow"
    onPress={() => openPlant(fern.id)}
  />
</PhotoGrid>
```

### Props

**PhotoTile**

| Prop | Type | Default | Use |
|---|---|---|---|
| `source` | `ImageSourcePropType \| null` | required | The photo: `{ uri }` or a bundled image. `null` draws the placeholder alone. |
| `title` | `RichText` | none | The caption's first line: a string, or runs with italic for a botanical name. Leave it out when the page title already names the photo, so the caption is only its `subtitle`, such as a credit. |
| `subtitle` | `RichText` | none | A muted second line, as a string or runs. |
| `aspect` | `number` | `1` | Width divided by height: `1` is square, `4 / 3` is landscape. |
| `area` | `Area` | none | Gives the placeholder that area's block and corner shape. |
| `onPress` | `() => void` | none | Makes the tile a button. |
| `label` | `string` | none | What a screen reader says, in place of the title and subtitle. |
| `size` | `'md' \| 'lg'` | `'md'` | `lg` is for one photo across the page: a heading-size title and a larger corner shape. |

**PhotoGrid**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The `PhotoTile`s to lay out. |

**Do**
- Give every tile in a grid the same `aspect`, so the captions line up.
- Name the thing in the `title`. A screen reader skips the photo and reads the caption.

**Don't**
- Lay words over a photo.
- Use a photo as the only way to tell two things apart.

### Good to know

- **When the name matters most**, use a `GroupRow` with `image` instead.
- **A placeholder** shows while the photo loads, if it fails, and when `source` is `null`. The frame keeps its size, so nothing moves.
- **A screen reader** hears `label`, or else the title and subtitle.

## spokenActions

`spokenActions(actions)` gives your own view the same screen-reader actions as `Block`'s `actions`. Spread what it returns on the view.

```tsx
<Pressable
  onPress={openPlant}
  accessibilityRole="button"
  accessibilityLabel="Basil, watered 08:10"
  {...spokenActions([
    { label: 'Water now', onPress: waterBasil },
    canEdit && { label: 'Edit', onPress: editBasil },
  ])}>
  …
</Pressable>
```

Give the actions on one view different labels. Empty entries are skipped, and it returns `null` when all are empty.

**Types:** `SpokenAction` is `{ label: string; onPress: () => void }`.
