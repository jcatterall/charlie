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

A chosen chip is filled and outlined. On a `Screen` with an `area`, it fills with that area's colour, outlined in ink and set bolder, so the choice never depends on colour alone. A chip that is not chosen has an `outline` edge, 3:1 on a card. `ChipGroup scroll` keeps chips on one row that scrolls sideways and runs to the screen's edges, so a chip cut off at the edge shows there are more; the row is as tall as a chip's tap area, so its edge cuts no touch off.

Give `accessibilityLabel` when a chip's word is ambiguous out of context, such as "Large" in two rows of sizes: `<Chip label="Large" accessibilityLabel="Dirty, large" … />`.

`useChosen()` returns this one chosen look (`fill`, `line`, `text`, `onArea`), for a control of your own that marks a choice, such as a weekday picker.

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

## Segmented

<!-- example: segmented -->

```tsx
<Segmented options={[['week', 'Week'], ['month', 'Month']]} value={range} onChange={setRange} />
```

The chosen segment takes the same look as a chosen chip, and a bolder label. The track is announced as a tab list. Each segment is drawn 40 points high and tapped across the track's full 48. At the largest text sizes the segments stack, each 48 points high, so no label breaks mid-word.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `options` | `[T, string][]` | required | Each option as a pair: its value, then the label shown. |
| `value` | `T` | required | The chosen option's value. |
| `onChange` | `(v: T) => void` | required | Called with the value of the option that was tapped. |

`T` is any string type, so `value` and `onChange` are checked against the options.

**Do** use it for two to four views of one thing. **Don't** use it for a longer list: that is a `ChoiceList`.

## Tile

A large tile. Used as a choice (`selected` given), it is plain with an `outline` edge until chosen, then filled with its area's colour, outlined in ink and ticked. A screen reader reads its title and second line.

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

One choice from a short list, as radio rows in one group. The empty ring is the `outline` colour. An option's third item is a muted line under its label.

<!-- example: choice-list -->

```tsx
<ChoiceList options={[['csv', 'Spreadsheet'], ['zip', 'Archive', 'Photos included']]} value={format} onChange={setFormat} />
```

`mark="tick"` is for rows whose second line is a status, such as "Done 08:53": no row has a circle, and the chosen row is filled and ticked at its end, because an empty circle beside "Done" reads as a thing not yet done.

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

A setting that is on or off, as one filled row: its name on the left and a switch on the right. The whole row toggles it, and a screen reader hears one switch with its label and state.

<!-- example: switch-row -->

```tsx
<SwitchRow label="Reminders" detail="At 08:00" value={on} onChange={setOn} />
```

The switch is drawn by charlie, the same on both phones. Off is a pale track with an `outline` edge and the knob at the left; on is a `primary` track with the knob at the right. So on and off differ by fill and by side, never by a faint colour alone. The knob moves at once, with no slide, so there is nothing to turn off for Reduce Motion.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The setting's name. |
| `value` | `boolean` | required | Whether the setting is on. |
| `onChange` | `(v: boolean) => void` | required | Called with the new state when the row or the switch is tapped. |
| `detail` | `string` | none | A muted line under the label, read by a screen reader as the hint. |
| `disabled` | `boolean` | none | Dims the row and stops taps. |

**Do** make a switch act at once. **Don't** use one inside a form that needs Save; use a chip or a `ChoiceList` there.
