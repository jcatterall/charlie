# Choices

Pick the control by how many options there are and whether they show at once.

| Need | Component |
|---|---|
| Two to four views of one thing | `Segmented` |
| A few short options, one or several | `Chip` in a `ChipGroup` |
| The one choice that matters on a form, made large | `Tile` with `selected` |
| One from a longer list | `ChoiceList` |
| A setting that is on or off | `SwitchRow` |
| A question with consequences | `ChoiceSheet` (see [Pages and sheets](pages-and-sheets.md)) |

## Chip and ChipGroup

<!-- example: chips -->

```tsx
<ChipGroup>
  <Chip label="Indoor" selected={place === 'in'} onPress={() => setPlace('in')} />
  <Chip label="Outdoor" selected={place === 'out'} onPress={() => setPlace('out')} />
</ChipGroup>
```

A chosen chip takes the one chosen look (`useChosen`, below). On a page it is filled in `primary` with `onPrimary` words. On a `Screen` with an `area`, it fills with that area's colour, outlined in ink and set bolder, so the choice never depends on colour alone. A chip that is not chosen is the surface colour with an `outline` edge, 3:1 on a card. A screen reader hears whether it is selected; on the web it is a toggle button (`aria-pressed`). A chip is drawn 40 points high and its tap area reaches 4 points above and below, so it is 48 to tap.

`ChipGroup` wraps its chips onto more rows, 8 points apart. `ChipGroup scroll` keeps chips on one row that scrolls sideways and runs to the screen's edges, so a chip cut off at the edge shows there are more; the row is as tall as a chip's tap area, so its edge cuts no touch off.

Give `accessibilityLabel` when a chip's word is ambiguous out of context, such as "Large" in two rows of sizes: `<Chip label="Large" accessibilityLabel="Pot, large" … />`. Without it, a screen reader reads the chip's word.

<!-- example: chips-spoken-name -->

### Props

**Chip**

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The words on the chip. |
| `selected` | `boolean` | none | Shows the chip as chosen: filled and outlined. |
| `onPress` | `() => void` | required | Called when the chip is tapped. |
| `accessibilityLabel` | `string` | none | Names a chip whose word alone is ambiguous, such as "Large" in two rows of chips. |

**ChipGroup**

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The chips. |
| `scroll` | `boolean` | none | Keeps the chips on one row that scrolls sideways, in place of wrapping. |

**Do** let a chosen chip show by its fill, outline and weight together. **Don't** show a choice by colour alone.

<!-- example: do-dont-colour -->

## useChosen

The one look of a chosen chip, segment or weekday, for a control of your own that marks a choice. `Chip` and `Segmented` use it, so a control built with it matches them.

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

It returns four things:

| Field | Type | On a page | On a `Screen` with an `area` |
|---|---|---|---|
| `fill` | `string` | `primary` | The area's block colour |
| `line` | `string` | `primary` | `ink` |
| `text` | `string` | `onPrimary` | `ink` |
| `onArea` | `boolean` | `false` | `true`: set the words bolder too |

**Do** draw the outline as well as the fill, so the choice shows without colour. **Don't** invent a second chosen look for one screen.

## Segmented

<!-- example: segmented -->

```tsx
<Segmented options={[['week', 'Week'], ['month', 'Month']]} value={range} onChange={setRange} />
```

The chosen segment takes the same look as a chosen chip (`useChosen`), and a bold label; the others have muted labels. On a `Screen` with an `area` the chosen segment fills with that area's colour and an ink outline. The track is announced as a tab list, and each segment as a tab that says whether it is selected. Each segment is drawn 40 points high and tapped across the track's full 48. At the largest text sizes the segments stack, each 48 points high, so no label breaks mid-word.

<!-- example: segmented-area -->

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `options` | `[T, string][]` | required | Each option as a pair: its value, then the label shown. |
| `value` | `T` | required | The chosen option's value. |
| `onChange` | `(v: T) => void` | required | Called with the value of the option that was tapped. |

`T` is any string type, so `value` and `onChange` are checked against the options.

**Do** use it for two to four views of one thing. **Don't** use it for a longer list: that is a `ChoiceList`.

## Tile

A large tile. A tile that acts straight away is filled with its area's block colour. Used as a choice (`selected` given), it is plain with an `outline` edge until chosen, then filled with its area's colour, outlined in ink and ticked, and a screen reader hears whether it is selected. Without `area` the tile is the surface colour. A screen reader reads its title and second line ("Morning, 06:00").

<!-- example: tiles -->

```tsx
<Row>
  <Tile title="Seed" area="sow" fill selected={kind === 'seed'} onPress={() => setKind('seed')} />
  <Tile title="Plant" area="sow" fill selected={kind === 'plant'} onPress={() => setKind('plant')} />
</Row>
```

With `image`, a square photo fills the tile's top and the title sits under it, for a grid of things chosen by sight. The chosen tile keeps its ink outline, and its tick sits on a round patch so it reads over any photo. Pass `null` for a tile with no photo yet: it keeps the photo's space, filled quietly, so the tiles of a grid stay the same size. The same fill shows while a photo loads.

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
| `onPress` | `() => void` | required | Called when the tile is tapped. |
| `subtitle` | `string` | none | A muted line under the title. |
| `area` | `Area` | none | Fills the tile with that area's block colour. Without it the tile takes the surface colour. |
| `height` | `number` | `104` | The least height, in points. |
| `center` | `boolean` | none | Centres the title and subtitle. |
| `fill` | `boolean` | none | Shares a row's width equally with sibling tiles. |
| `selected` | `boolean` | none | Makes the tile one of a choice: plain until chosen, then filled, outlined in ink and ticked. |
| `image` | `ImageSourcePropType \| null` | none | A square photo across the tile's top, with the title under it. `null` keeps its space as a placeholder. |

**Do** pass `selected` to every tile of a choice, true or false, so each is announced as chosen or not. **Don't** pass it to a tile that acts straight away.

## ChoiceList

One choice from a short list, as rows of one `ListGroup`. Each row is a radio that says whether it is checked, at least 52 points high, and the chosen row's label is bold. The empty ring is the `outline` colour, 3:1 on a card; the chosen ring is a thick ink ring. An option's third item is a muted line under its label. A row has no spoken name of its own, so a screen reader reads its label and its line.

<!-- example: choice-list -->

```tsx
<ChoiceList options={[['csv', 'Spreadsheet'], ['zip', 'Archive', 'Photos included']]} value={format} onChange={setFormat} />
```

`mark="tick"` is for rows whose second line is a status, such as "Done 08:53": no row has a circle, and the chosen row is filled and ticked at its end, because an empty circle beside "Done" reads as a thing not yet done.

<!-- example: choice-list-tick -->

```tsx
<ChoiceList mark="tick" value={who} onChange={setWho}
  options={[['sam', 'Sam', 'Done 08:53'], ['alex', 'Alex', 'Not yet']]} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `options` | `[T, string, string?][]` | required | Each option: its value, the label shown, and an optional muted line under the label. |
| `value` | `T` | required | The chosen option's value. |
| `onChange` | `(v: T) => void` | required | Called with the value of the option that was tapped. |
| `mark` | `'ring' \| 'tick'` | `'ring'` | `tick` for rows whose second line is a status: the chosen row is filled and ticked, with no circles. |

`T` is any string type, so `value` and `onChange` are checked against the options.

**Do** use it for one choice from a list too long for chips. **Don't** use it for a setting that is on or off: that is a `SwitchRow`.

## SwitchRow

A setting that is on or off, as one filled row on its own: its name on the left and a switch on the right. It is not a row of a `ListGroup`; put it straight in the page, and take it out of any `ListGroup` it sat in before 0.3.0. The whole row toggles it, and a screen reader hears one switch with its label and state, and `detail` as the hint. The row is at least 52 points high.

<!-- example: switch-row -->

```tsx
<SwitchRow label="Reminders" detail="At 08:00" value={on} onChange={setOn} />
```

The switch is drawn by charlie, the same on both phones, rather than the phone's own. Off is a pale track with an `outline` edge and the knob at the left; on is a `primary` track with the knob at the right. So on and off differ by fill and by side, never by a faint colour alone. The knob moves at once, with no slide, so there is nothing to turn off for Reduce Motion. A `disabled` row is faded to 40%, takes no taps and is announced as disabled.

`switchLook(color, value)` gives the colours the switch is drawn in, `{ track, edge, knob, knobEdge, side }`, from a palette (`useColors()`) and the state. `side` is `'flex-start'` off and `'flex-end'` on. Use it to draw a matching switch of your own, or to check the colours in a test.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The setting's name. |
| `value` | `boolean` | required | Whether the setting is on. |
| `onChange` | `(v: boolean) => void` | required | Called with the new state when the row or the switch is tapped. |
| `detail` | `string` | none | A muted line under the label, read by a screen reader as the hint. |
| `disabled` | `boolean` | none | Dims the row and stops taps. |

**Do** make a switch act at once. **Don't** use one inside a form that needs Save; use a chip or a `ChoiceList` there. **Don't** put a `SwitchRow` in a `ListGroup`: it is a filled row of its own.
