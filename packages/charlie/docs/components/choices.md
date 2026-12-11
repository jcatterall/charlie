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

<!-- example: do-dont-colour -->

## Segmented

<!-- example: segmented -->

```tsx
<Segmented options={[['week', 'Week'], ['month', 'Month']]} value={range} onChange={setRange} />
```

The chosen segment takes the same look as a chosen chip, and a bolder label. The track is announced as a tab list. Each segment is drawn 40 points high and tapped across the track's full 48. At the largest text sizes the segments stack, each 48 points high, so no label breaks mid-word.

## Tile

A large tile. Used as a choice (`selected` given), it is plain with an `outline` edge until chosen, then filled with its area's colour, outlined in ink and ticked. A screen reader reads its title and second line.

<!-- example: tiles -->

```tsx
<Row>
  <Tile title="Seed" area="sow" fill selected={kind === 'seed'} onPress={() => setKind('seed')} />
  <Tile title="Plant" area="sow" fill selected={kind === 'plant'} onPress={() => setKind('plant')} />
</Row>
```

## ChoiceList

One choice from a short list, as radio rows in one group. The empty ring is the `outline` colour. An option's third item is a muted line under its label.

<!-- example: choice-list -->

```tsx
<ChoiceList options={[['csv', 'Spreadsheet'], ['zip', 'Archive', 'Photos included']]} value={format} onChange={setFormat} />
```

`mark="tick"` is for rows whose second line is a status, such as "Done 08:53": no row has a circle, and the chosen row is filled and ticked at its end, because an empty circle beside "Done" reads as a thing not yet done.

## SwitchRow

A setting that is on or off, as one filled row: its name on the left and a switch on the right. The whole row toggles it, and a screen reader hears one switch with its label and state.

<!-- example: switch-row -->

```tsx
<SwitchRow label="Reminders" detail="At 08:00" value={on} onChange={setOn} />
```

The switch is drawn by charlie, the same on both phones. Off is a pale track with an `outline` edge and the knob at the left; on is a `primary` track with the knob at the right. So on and off differ by fill and by side, never by a faint colour alone. The knob moves at once, with no slide, so there is nothing to turn off for Reduce Motion.

**Do** make a switch act at once. **Don't** use one inside a form that needs Save; use a chip or a `ChoiceList` there.
