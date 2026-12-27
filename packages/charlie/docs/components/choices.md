# Choices

These components let a person pick from options. Choose one by how many options there are and how much each one matters.

| Need | Component | Example |
|---|---|---|
| Two to four views of one thing | `Segmented` | Week or Month on a chart |
| A few short options, one or several | `Chip` in a `ChipGroup` | Pot size: Small, Medium, Large |
| The one choice that matters on a form, made large | `Tile` with `selected` | Seed or Plant, at the top of a sowing form |
| One from a longer list, or options that need a second line | `ChoiceList` | Export as Spreadsheet or Archive |
| A colour or a picture for something the person makes | `AreaPicker`, `ShapePicker` | How a new kind of task looks |
| A setting that is on or off | `SwitchRow` | Reminders |
| A question with consequences | `ChoiceSheet` (see [Pages and sheets](pages-and-sheets.md)) | Change this task, or this and later ones? |

## Chip and ChipGroup

A chip is a short option that can be chosen. Use chips for a few options with short names, such as sizes or tags. When options need a second line, use a `ChoiceList`.

<!-- example: chips -->

```tsx
const [place, setPlace] = useState<'in' | 'out'>('in');

<Section title="Where it grows">
  <ChipGroup>
    <Chip label="Indoor" selected={place === 'in'} onPress={() => setPlace('in')} />
    <Chip label="Outdoor" selected={place === 'out'} onPress={() => setPlace('out')} />
  </ChipGroup>
</Section>
```

**How a chosen chip looks.** It takes the one chosen look (`useChosen`, below):

- On a page, it is filled in `primary` with `onPrimary` words.
- On a `Screen` with an `area`, it is filled with the area's colour, outlined in ink and set bolder. So the choice never depends on colour alone.
- A chip that is not chosen is the surface colour with an `outline` edge, 3:1 on a card.

**Accessibility.** A screen reader hears whether a chip is selected. On the web it is a toggle button (`aria-pressed`). A chip is drawn 40 points high, and its tap area reaches 4 points above and below, so it is 48 points to tap.

**Wrapping or scrolling.** `ChipGroup` wraps its chips onto more rows, 8 points apart. `ChipGroup scroll` keeps them on one row that scrolls sideways and runs to the screen's edges. A chip cut off at the edge shows there are more. The row scrolls by itself to keep the chosen chip in sight. The row is as tall as a chip's tap area, so its edge cuts off no part of a tap area.

**A spoken name.** Give `accessibilityLabel` when a chip's word is unclear on its own, such as "Large" in two rows of sizes: `<Chip label="Large" accessibilityLabel="Pot, large" … />`. Without it, a screen reader reads the chip's word.

<!-- example: chips-spoken-name -->

### Props

**Chip**

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The words on the chip. |
| `selected` | `boolean` | none | Shows the chip as chosen: filled and outlined. |
| `onPress` | `() => void` | required | Runs when the chip is tapped. |
| `accessibilityLabel` | `string` | none | Names a chip whose word is unclear on its own, such as "Large" in two rows of chips. |

**ChipGroup**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The chips. |
| `scroll` | `boolean` | none | Keeps the chips on one row that scrolls sideways, in place of wrapping. |

**Do** let a chosen chip show by its fill, outline and weight together. **Don't** show a choice by colour alone.

<!-- example: do-dont-colour -->

## useChosen

A hook that returns the colours of a chosen chip, segment or weekday. Use it to draw a control of your own that marks a choice. `Chip` and `Segmented` use it, so your control will match them.

<!-- example: use-chosen -->

```tsx
function Day({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const chosen = useChosen();
  const color = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }}
      style={{ borderWidth: 1.5, borderColor: on ? chosen.line : color.outline, backgroundColor: on ? chosen.fill : color.surface }}>
      <Text weight={on && chosen.onArea ? '700' : undefined} style={{ color: on ? chosen.text : color.ink }}>{label}</Text>
    </Pressable>
  );
}
```

It returns four fields:

| Field | Type | On a page | On a `Screen` with an `area` |
|---|---|---|---|
| `fill` | `string` | `primary` | The area's block colour |
| `line` | `string` | `primary` | `ink` |
| `text` | `string` | `onPrimary` | `ink` |
| `onArea` | `boolean` | `false` | `true`: set the words bolder too |

**Do** draw the outline as well as the fill, so the choice shows without colour. **Don't** invent a second chosen look for one screen.

## Segmented

Two to four views of the same thing, side by side, such as a chart by week or by month. Use it to change what a page shows, not to fill in a form; in a form, use chips.

<!-- example: segmented -->

```tsx
const [range, setRange] = useState<'week' | 'month'>('week');

<Segmented options={[['week', 'Week'], ['month', 'Month']]} value={range} onChange={setRange} />
<BarChart area="water" bars={range === 'week' ? weekBars : monthBars} />
```

The chosen segment takes the same look as a chosen chip (`useChosen`) and a bold label. The others have muted labels. On a `Screen` with an `area`, the chosen segment is filled with the area's colour and outlined in ink. The fill slides to a new choice; with Reduce Motion on it is there at once.

A screen reader hears the track as a tab list, and each segment as a tab that says whether it is selected. Each segment is drawn 40 points high and can be tapped across the track's full 48. At the largest text sizes the segments stack, each 48 points high, so no label breaks mid-word. Side by side, a label too long for its segment shrinks to fit on one line.

<!-- example: segmented-area -->

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `options` | `[T, string][]` | required | Each option as a pair: its value, then the label shown. |
| `value` | `T` | required | The chosen option's value. |
| `onChange` | `(v: T) => void` | required | Runs with the value of the option that was tapped. |
| `areas` | `Partial<Record<T, Area>>` | none | The area each view belongs to. The chosen segment takes its colour, as on a `Screen` with that `area`. |

`T` is any string type, so TypeScript checks `value` and `onChange` against the options.

**Do** use it for two to four views of one thing. **Don't** use it for a longer list: use a `ChoiceList`.

## Tile

A large tile to tap. Use tiles for the one choice that matters most on a form, such as Seed or Plant at the top of a sowing form. A tile can also act straight away, as a large button.

- **A tile that acts straight away** is filled with its area's block colour.
- **A tile that is one of a choice** (`selected` is given) is plain with an `outline` edge until chosen. Then it is filled with its area's colour, outlined in ink and ticked. A screen reader hears whether it is selected.
- **Without `area`**, the tile is the surface colour.

A screen reader reads its title, then its second line: "Morning, 06:00".

<!-- example: tiles -->

```tsx
<Row>
  <Tile title="Seed" area="sow" fill selected={kind === 'seed'} onPress={() => setKind('seed')} />
  <Tile title="Plant" area="sow" fill selected={kind === 'plant'} onPress={() => setKind('plant')} />
</Row>
```

**With a photo.** Give `image` to choose things by sight. A square photo fills the tile's top, and the title sits under it. The chosen tile keeps its ink outline, and its tick is an ink badge on the tile's corner, so it covers neither the photo nor the title. Pass `null` for a tile with no photo yet: it keeps the photo's space, filled with a quiet colour, so every tile in a grid stays the same size. The same fill shows while a photo loads.

<!-- example: tiles-photo -->

```tsx
<Row>
  <Tile title="Basil" image={{ uri: basil.photo }} fill selected={picked === 'basil'} onPress={() => setPicked('basil')} />
  <Tile title="Fern" image={null} fill selected={picked === 'fern'} onPress={() => setPicked('fern')} />
</Row>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The tile's words. A screen reader says the title, then the subtitle. |
| `onPress` | `() => void` | required | Runs when the tile is tapped. |
| `subtitle` | `string` | none | A muted line under the title. |
| `area` | `Area` | none | Fills the tile with the area's block colour. Without it, the tile is the surface colour. |
| `height` | `number` | `104` | The smallest height, in points. |
| `center` | `boolean` | none | Centres the title and subtitle. |
| `fill` | `boolean` | none | Shares a row's width equally with the tiles beside it. |
| `selected` | `boolean` | none | Makes the tile one of a choice: plain until chosen, then filled, outlined in ink and ticked. |
| `image` | `ImageSourcePropType \| null` | none | A square photo across the tile's top, with the title under it. `null` keeps its space empty. |

**Do** pass `selected` to every tile of a choice, `true` or `false`, so each is announced as chosen or not. **Don't** pass it to a tile that acts straight away.

## ChoiceList

One choice from a list, as the rows of one `ListGroup`. Use it when there are too many options for chips, or when each option needs a second line.

Each row is a radio button that says whether it is checked. Rows are at least 52 points high, and the chosen row's label is bold. The empty ring is the `outline` colour, 3:1 on a card. The chosen ring is a thick ink ring.

An option's third item is a muted line under its label. A row has no spoken name of its own, so a screen reader reads its label and then its line.

<!-- example: choice-list -->

```tsx
const [format, setFormat] = useState<'csv' | 'zip'>('csv');

<ChoiceList value={format} onChange={setFormat}
  options={[['csv', 'Spreadsheet'], ['zip', 'Archive', 'Photos included']]} />
```

**Ticks for a status.** Use `mark="tick"` when each row's second line is a status, such as "Done 08:53". No row has a circle, and the chosen row is filled and ticked at its end. An empty circle beside "Done" would read as a thing not yet done.

<!-- example: choice-list-tick -->

```tsx
<ChoiceList mark="tick" value={bed} onChange={setBed}
  options={[['front', 'Front bed', 'Watered 08:53'], ['back', 'Back bed', 'Not yet']]} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `options` | `[T, string, string?][]` | required | Each option: its value, the label shown, and an optional muted line under the label. |
| `value` | `T` | required | The chosen option's value. |
| `onChange` | `(v: T) => void` | required | Runs with the value of the option that was tapped. |
| `mark` | `'ring' \| 'tick'` | `'ring'` | `tick` for rows whose second line is a status: the chosen row is filled and ticked, and no row has a circle. |

`T` is any string type, so TypeScript checks `value` and `onChange` against the options.

**Do** use it for one choice from a list too long for chips. **Don't** use it for a setting that is on or off: use a `SwitchRow`.

## AreaPicker and ShapePicker

These choose how a thing the person makes will look: `AreaPicker` its colour, as a round swatch of each area, and `ShapePicker` its picture, as a tile for each shape. Use them together, so the chosen tile shows the thing in its colour.

<!-- example: area-shape-pickers -->

```tsx
const [colour, setColour] = useState<'water' | 'sow'>('water');
const [shape, setShape] = useState<'drop' | 'leaf' | 'dot'>('leaf');

<Section title="Colour">
  <AreaPicker value={colour} onChange={setColour} options={[['water', 'Blue'], ['sow', 'Green']]} />
</Section>
<Section title="Picture">
  <ShapePicker value={shape} area={colour} onChange={setShape} options={[['drop', 'Drop'], ['leaf', 'Leaf'], ['dot', 'No picture']]} />
</Section>
```

- **The chosen swatch** has a thick ink ring and a tick, and the chosen tile an ink outline and its area's colours. So the choice never depends on colour alone.
- **A screen reader** hears a group of radio buttons, each read as its name, so name what is seen: "Blue", not the area's own name.
- **Each is at least 48 points to tap**, and they wrap onto more rows. Five swatches fit one row of the narrowest phone.
- **A pressed one** fades and gives way a little; with Reduce Motion on it only fades.

### Props

**AreaPicker**

| Prop | Type | Default | Use |
|---|---|---|---|
| `options` | `[T, string][]` | required | Each area with the name of its colour. |
| `value` | `T` | required | The chosen area. |
| `onChange` | `(area: T) => void` | required | Runs with the area that was tapped. |

**ShapePicker**

| Prop | Type | Default | Use |
|---|---|---|---|
| `options` | `[T, string][]` | required | Each shape by its name (built in, the theme's own, or `'dot'`) with what it is in words. |
| `value` | `T` | required | The chosen shape. |
| `area` | `Area` | required | The chosen tile's colours. |
| `onChange` | `(shape: T) => void` | required | Runs with the shape that was tapped. |

**Types:** `NamedShape` is any `Shape` given by name rather than as a PNG.

**Do** offer only colours the app's own areas do not already stand for. **Don't** use either to choose between things that have names: use chips.

## SwitchRow

A setting that is on or off, as one filled row: its name on the left and a switch on the right. A tap anywhere on the row flips it. Use it for settings that act at once, such as reminders.

<!-- example: switch-row -->

```tsx
<Stack>
  <SwitchRow label="Reminders" detail="At 08:00" value={reminders} onChange={setReminders} />
  <SwitchRow label="Frost warnings" value={frost} onChange={setFrost} />
</Stack>
```

**It is not a `ListGroup` row.** Put it straight on the page, and stack several with `Stack`. Before 0.3.0 it sat inside a `ListGroup`; take it out of one when upgrading.

**Accessibility.** A screen reader hears one switch with its label and state, and `detail` as the hint. The row is at least 52 points high. A `disabled` row is faded to 40%, takes no taps and is announced as disabled.

**How the switch looks.** Charlie draws the switch itself, so it is the same on both phones. Off is a pale track with an `outline` edge and a knob of the same colour at the left. On is a `primary` track with the knob at the right. So on and off differ by fill and by side, never by a faint colour alone. The knob moves at once with no slide, so there is nothing to change for Reduce Motion.

**Your own switch.** `switchLook(color, value)` returns the switch's colours, `{ track, edge, knob, knobEdge, side }`, from a palette (`useColors()`) and the state. `side` is `'flex-start'` when off and `'flex-end'` when on. Use it to draw a matching switch, or to check the colours in a test.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The setting's name. |
| `value` | `boolean` | required | Whether the setting is on. |
| `onChange` | `(v: boolean) => void` | required | Runs with the new state when the row or the switch is tapped. |
| `detail` | `string` | none | A muted line under the label, read by a screen reader as the hint. |
| `disabled` | `boolean` | none | Dims the row and stops taps. |

**Do** make a switch act at once. **Don't** use one in a form that has a Save button; use a chip or a `ChoiceList` there. **Don't** put a `SwitchRow` in a `ListGroup`.
