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

A chosen chip is filled and outlined. On a `Screen` with an `area`, it fills with that area's colour, outlined in ink and set bolder, so the choice never depends on colour alone. `ChipGroup scroll` keeps chips on one row that scrolls sideways and runs to the screen's edges, so a chip cut off at the edge shows there are more.

<!-- example: do-dont-colour -->

## Segmented

<!-- example: segmented -->

```tsx
<Segmented options={[['week', 'Week'], ['month', 'Month']]} value={range} onChange={setRange} />
```

The chosen segment is filled and bolder, well past 3:1 against its track. It is announced as a tab.

## Tile

A large tile. Used as a choice (`selected` given), it is plain until chosen, then filled with its area's colour, outlined in ink and ticked.

<!-- example: tiles -->

```tsx
<Row>
  <Tile title="Seed" area="sow" fill selected={kind === 'seed'} onPress={() => setKind('seed')} />
  <Tile title="Plant" area="sow" fill selected={kind === 'plant'} onPress={() => setKind('plant')} />
</Row>
```

## ChoiceList

One choice from a short list, as radio rows in one group.

<!-- example: choice-list -->

```tsx
<ChoiceList options={[['csv', 'Spreadsheet'], ['zip', 'Archive']]} value={format} onChange={setFormat} />
```

## SwitchRow

A setting that is on or off. The whole row toggles it, and a screen reader hears one switch with its label and state.

<!-- example: switch-row -->

```tsx
<ListGroup>
  <SwitchRow label="Reminders" detail="At 08:00" value={on} onChange={setOn} />
</ListGroup>
```

**Do** make a switch act at once. **Don't** use one inside a form that needs Save; use a chip or a `ChoiceList` there.
