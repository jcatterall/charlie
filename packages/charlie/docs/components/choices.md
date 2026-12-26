# Choices

These components let a person pick from options. Choose one by how many options there are and how much each one matters.

Not sure which? See [Which one to use](#which-one-to-use).

## Chip and ChipGroup

A chip is a short option that can be chosen, such as a size or a tag. When options need a second line, use a `ChoiceList`.

<!-- example: chips -->

```tsx
const [place, setPlace] = useState<'in' | 'out'>('in');

<Section title="Where it grows">
  <ChipGroup>
    <Chip
      label="Indoor"
      selected={place === 'in'}
      onPress={() => setPlace('in')}
    />
    <Chip
      label="Outdoor"
      selected={place === 'out'}
      onPress={() => setPlace('out')}
    />
  </ChipGroup>
</Section>
```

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

**Do**
- Give `accessibilityLabel` when a chip's word is unclear alone: "Pot, large" for "Large".

**Don't**
- Show a choice by colour alone. A chosen chip already changes its fill and outline.

<!-- example: chips-spoken-name -->

### Good to know

- **On a page**, a chosen chip is filled in `primary`. On a `Screen` with an [area](../areas-and-shapes.md), it takes that area's colour and an ink outline.
- **A screen reader** hears whether a chip is selected.
- **Tap area**: a chip is drawn 40 points high and is 48 to tap.
- **`ChipGroup scroll`** runs to the screen's edges, so a cut-off chip shows there are more.

## useChosen

A hook that returns the colours of a chosen chip, segment or weekday. Use it to draw a control of your own that matches them.

<!-- example: use-chosen -->

```tsx
type DayProps = {
  label: string;
  on: boolean;
  onPress: () => void;
};

function Day({ label, on, onPress }: DayProps) {
  const chosen = useChosen();
  const color = useColors();
  const box = {
    borderWidth: 1.5,
    borderColor: on ? chosen.line : color.outline,
    backgroundColor: on ? chosen.fill : color.surface,
  };
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={box}>
      <Text
        weight={on && chosen.onArea ? '700' : undefined}
        style={{ color: on ? chosen.text : color.ink }}>
        {label}
      </Text>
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

**Do**
- Draw the outline as well as the fill, so the choice shows without colour.

**Don't**
- Invent a second chosen look for one screen.

## Segmented

Two to four views of the same thing, side by side. Use it to change what a page shows; in a form, use chips.

<!-- example: segmented -->

```tsx
const [range, setRange] = useState<'week' | 'month'>('week');

<Segmented
  options={[['week', 'Week'], ['month', 'Month']]}
  value={range}
  onChange={setRange}
/>
<BarChart
  area="water"
  bars={range === 'week' ? weekBars : monthBars}
/>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `options` | `[T, string][]` | required | Each option as a pair: its value, then the label shown. |
| `value` | `T` | required | The chosen option's value. |
| `onChange` | `(v: T) => void` | required | Runs with the value of the option that was tapped. |

`T` is any string type, so TypeScript checks `value` and `onChange` against the options.

**Do**
- Use it for two to four views of one thing.

**Don't**
- Use it for a longer list: use a `ChoiceList`.

<!-- example: segmented-area -->

### Good to know

- **In an area**: on a `Screen` with an `area`, the chosen segment takes that colour and an ink outline.
- **A screen reader** hears a list of tabs, and which one is selected.
- **At the largest text sizes** the segments stack, so no label breaks mid-word.

## Tile

A large tile to tap, for the one choice that matters most on a form. A tile can also act straight away, as a large button.

<!-- example: tiles -->

```tsx
<Row>
  <Tile
    title="Seed"
    area="sow"
    fill
    selected={kind === 'seed'}
    onPress={() => setKind('seed')}
  />
  <Tile
    title="Plant"
    area="sow"
    fill
    selected={kind === 'plant'}
    onPress={() => setKind('plant')}
  />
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

**Do**
- Pass `selected` to every tile of a choice, `true` or `false`, so each is announced as chosen or not.

**Don't**
- Pass it to a tile that acts straight away.

### With a photo

Give `image` to choose things by sight. Pass `null` for a tile with no photo yet, so every tile in a grid stays the same size.

<!-- example: tiles-photo -->

```tsx
<Row>
  <Tile
    title="Basil"
    image={{ uri: basil.photo }}
    fill
    selected={picked === 'basil'}
    onPress={() => setPicked('basil')}
  />
  <Tile
    title="Fern"
    image={null}
    fill
    selected={picked === 'fern'}
    onPress={() => setPicked('fern')}
  />
</Row>
```

## ChoiceList

One choice from a list. Use it when there are too many options for chips, or when each needs a second line.

<!-- example: choice-list -->

```tsx
const [format, setFormat] = useState<'csv' | 'zip'>('csv');

<ChoiceList
  value={format}
  onChange={setFormat}
  options={[
    ['csv', 'Spreadsheet'],
    ['zip', 'Archive', 'Photos included'],
  ]}
/>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `options` | `[T, string, string?][]` | required | Each option: its value, the label shown, and an optional muted line under the label. |
| `value` | `T` | required | The chosen option's value. |
| `onChange` | `(v: T) => void` | required | Runs with the value of the option that was tapped. |
| `mark` | `'ring' \| 'tick'` | `'ring'` | `tick` for rows whose second line is a status: the chosen row is filled and ticked, and no row has a circle. |

`T` is any string type, so TypeScript checks `value` and `onChange` against the options.

**Do**
- Use it for one choice from a list too long for chips.

**Don't**
- Use it for a setting that is on or off: use a `SwitchRow`.

### Ticks for a status

Use `mark="tick"` when each row's second line is a status. An empty circle beside "Watered 08:53" would read as not yet done.

<!-- example: choice-list-tick -->

```tsx
<ChoiceList
  mark="tick"
  value={bed}
  onChange={setBed}
  options={[
    ['front', 'Front bed', 'Watered 08:53'],
    ['back', 'Back bed', 'Not yet'],
  ]}
/>
```

### Good to know

Each row is a radio button at least 52 points high. A screen reader reads its label, then its second line, and says whether it is checked.

## SwitchRow

A setting that is on or off and acts at once, such as reminders. A tap anywhere on the row flips it.

<!-- example: switch-row -->

```tsx
<Stack>
  <SwitchRow
    label="Reminders"
    detail="At 08:00"
    value={reminders}
    onChange={setReminders}
  />
  <SwitchRow
    label="Frost warnings"
    value={frost}
    onChange={setFrost}
  />
</Stack>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The setting's name. |
| `value` | `boolean` | required | Whether the setting is on. |
| `onChange` | `(v: boolean) => void` | required | Runs with the new state when the row or the switch is tapped. |
| `detail` | `string` | none | A muted line under the label, read by a screen reader as the hint. |
| `disabled` | `boolean` | none | Dims the row and stops taps. |

**Do**
- Make a switch act at once.
- Put it straight on the page, and stack several with `Stack`.

**Don't**
- Use one in a form that has a Save button; use a chip or a `ChoiceList` there.
- Put a `SwitchRow` in a `ListGroup`. Before 0.3.0 it sat in one, so take it out when upgrading.

### Good to know

- **A screen reader** hears one switch with its label and state, and `detail` as the hint.
- **On and off** differ by fill and by side, never by colour alone.
- **`switchLook(color, value)`** returns the switch's colours, `{ track, edge, knob, knobEdge, side }`, for a matching switch of your own. Pass it `useColors()` and the state. `side` is `'flex-start'` when off and `'flex-end'` when on.

## Which one to use

| Need | Component | Example |
|---|---|---|
| Two to four views of one thing | `Segmented` | Week or Month on a chart |
| A few short options, one or several | `Chip` in a `ChipGroup` | Pot size: Small, Medium, Large |
| The one choice that matters on a form, made large | `Tile` with `selected` | Seed or Plant, at the top of a sowing form |
| One from a longer list, or options that need a second line | `ChoiceList` | Export as Spreadsheet or Archive |
| A setting that is on or off | `SwitchRow` | Reminders |
| A question with consequences | `ChoiceSheet` (see [Pages and sheets](pages-and-sheets.md)) | Change this task, or this and later ones? |
