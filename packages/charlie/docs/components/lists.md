# Lists

A list of like things is one `ListGroup`: rows on one rounded card with thin lines between them, like a grouped iOS list. Cards are for mixed content. Its rows are `GroupRow`, `ListRow`, `Disclosure` or rows of your own.

Rows in this page are at least 52 points tall, and their words wrap onto more lines rather than being cut off with an ellipsis.

<!-- example: list-group -->

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The rows. A thin line is drawn above every row but the first. |

## GroupRow

An area's badge (or a colour dot, or a small photo), a title, an optional detail line and value, and an arrow when it opens something.

```tsx
<ListGroup>
  <GroupRow title="Basil" subtitle="Every 3 days" area="water" onPress={open} />
  <GroupRow title="Tomatoes" subtitle="Every day" area="water" onPress={open} onRemove={() => remove(id)} />
</ListGroup>
```

A screen reader hears the row as one sentence of what it shows, its title, detail and value: "Basil, Every 3 days". Give `label` to say something else. A row with `trailing` leaves the value out of the sentence, because the control stands in its place. A row with no `onPress` is plain text read as one stop, never a button switched off.

With `image`, the row leads with a 44-point photo in place of the badge, for a list of things each with its own picture. Pass `null` for a row with no photo yet: it keeps the photo's space, filled quietly or, with `area`, with that area's block and shape, so the rows stay in line. The same placeholder shows while a photo loads and stays if it fails.

<!-- example: list-photos -->

```tsx
<ListGroup>
  <GroupRow title="Basil" subtitle="Sown 2 May" image={{ uri: basil.photo }} area="sow" onPress={open} />
  <GroupRow title="Fern" subtitle="No photo yet" image={null} area="sow" onPress={open} />
</ListGroup>
```

A row whose tap adds or does something, rather than opening a page, hides its arrow with `chevron={false}`. `trailing` puts a small control at the row's end in place of `value`, such as a small button. It sits beside the row, not inside it, so a tap on it never opens the row and a screen reader reaches each on its own. Give the control a label that makes sense alone: "Add basil", not "Add".

<!-- example: list-trailing -->

```tsx
<ListGroup>
  <GroupRow title="Basil" subtitle="Herb" area="sow" chevron={false} onPress={() => add('basil')} label="Add basil" />
  <GroupRow title="Fern" subtitle="Shade" area="sow" onPress={open}
    trailing={<Button label="Add" size="sm" kind="secondary" accessibilityLabel="Add fern" onPress={() => add('fern')} />} />
</ListGroup>
```

With `onRemove`, the row can be swiped left to remove it, over a red strip that names the action, and a screen reader gets "Remove" as an action on the row. Pulled past 120 points and let go, the row slides off and `onRemove` is called; a shorter pull slides back. A row that opens nothing also shows a red "Remove" button at its end, 48 points to tap and read as "Remove Basil", so the swipe is never the only way. A row that opens something shows no button: keep its delete inside what it opens. Removing asks nothing: show a toast with Undo. If `onRemove` returns a promise that rejects, the row slides back.

The swipe needs the `GestureHandlerRootView` from [Getting started](../getting-started.md).

<!-- example: group-row-remove -->

```tsx
<ListGroup>
  <GroupRow title="Basil" subtitle="Every 3 days" area="water" onRemove={() => remove('basil')} />
</ListGroup>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `RichText` | required | The row's main words: a string, or runs with italic for a botanical name. |
| `subtitle` | `RichText` | none | A muted detail line under the title, a string or runs. |
| `area` | `Area` | none | Shows that area's badge. |
| `shape` | `Shape` | none | A picture on the badge in place of the area's own shape. |
| `tint` | `string` | none | The colour of a dot shown when there is no `area`. |
| `image` | `ImageSourcePropType \| null` | none | A 44-point photo in place of the badge. `null` keeps its space as a placeholder. |
| `value` | `string` | none | A short muted value on the right. Not drawn when `trailing` is given. |
| `trailing` | `ReactNode` | none | A small control at the row's end in place of `value`, such as `<Button size="sm">`. Reached separately from the row. |
| `onPress` | `() => void` | none | Makes the row a button and shows an arrow. |
| `chevron` | `boolean` | shown with `onPress` | The arrow at the row's end. `false` for a row whose tap adds or does something rather than opening a page. |
| `label` | `string` | none | What a screen reader says, in place of the row's sentence of title, detail and value. |
| `onRemove` | `() => void \| Promise<unknown>` | none | Removes the row's item when the row is swiped left, from the screen reader's Remove action, or with the row's Remove button when it has no `onPress`. A promise that rejects puts the row back. |

**Do** show a toast with Undo once a row is removed. **Don't** ask "Are you sure?" first.

## ListRow

A label on the left in muted text and a value on the right in bold, with an optional grey `detail` line under the label. It is a button only when it has `onPress`, and a screen reader then reads the words it shows. Without `onPress` it is one plain stop read as one sentence of label, value and detail, "Longest gap, 3h, Tue, 00:53", never a button switched off. A row with `children` and no `onPress` is not one stop: its children keep their own names, so a button inside it is reached on its own.

At the largest text sizes (1.6 times the usual text size or more) the value moves under the label, so neither breaks mid-word.

<!-- example: list-row -->

```tsx
<ListRow label="Longest gap" value="3h" detail="Tue, 00:53" />
<ListRow label="Units" value="Metric" onPress={openUnits} />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `RichText` | required | The words on the left: a string, or runs with italic for a botanical name. |
| `value` | `string` | none | The figure or words on the right. |
| `detail` | `string` | none | A grey line under the label. |
| `onPress` | `() => void` | none | Makes the row a button, read from the words it shows. |
| `children` | `ReactNode` | none | Content on the right in place of `value`, such as an `IconButton`. Without `onPress` it keeps its own names. |

**Do**
- Put the figure on the right and its when under the label.
- Make a tappable row's label and value make sense read together, such as "Units, Metric", because that is what a screen reader says.

**Don't**
- Chain figures with commas in one line.
- Put cards inside a list group, or a list group inside a card.

## Disclosure

A row that opens more detail under itself, in place, for something most people will not need. It is announced as expanded or collapsed, and its arrow turns. Its `detail` line is also its spoken hint. The detail fades in quickly; with Reduce Motion on it is there at once. Use it alone or as a row of a `ListGroup`. Leave `open` out and it keeps its own state.

<!-- example: disclosure -->

```tsx
<ListGroup>
  <Disclosure title="How this is counted" detail="Whole days only">
    <Text variant="secondary" tone="muted">Today is left out until it is over, so a morning is never compared with a whole day.</Text>
  </Disclosure>
</ListGroup>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The row's words, and its spoken name. |
| `children` | `ReactNode` | required | The detail shown under the row when it is open. |
| `detail` | `string` | none | A grey line under the title, shown open or closed. |
| `defaultOpen` | `boolean` | `false` | Whether it starts open, when it keeps its own state. |
| `open` | `boolean` | none | Whether it is open, when the screen holds the state. When given, it wins over the row's own state. |
| `onChange` | `(open: boolean) => void` | none | Called with the new state on each tap. |

**Do** keep what everyone needs outside it. **Don't** hide a form's required field, an error or the main action inside one.

## SettingRow

A setting: its name on the left and the control that sets it on the right, each taking half the width. The control keeps its own name, role and tap area.

```tsx
<Stack gap="xs">
  <SettingRow label="Length"><Segmented options={[['cm', 'cm'], ['in', 'inches']]} value={units.length} onChange={setLength} /></SettingRow>
  <SettingRow label="Temperature"><Segmented options={[['c', '°C'], ['f', '°F']]} value={units.temp} onChange={setTemp} /></SettingRow>
</Stack>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The setting's name, in muted text. |
| `children` | `ReactNode` | required | The control, such as a `Segmented`. |

**Do** use it for a short choice beside its name. **Don't** use it to show a value that cannot be changed here: that is a `ListRow`.

## MenuTile

A place to go, as a large row on its own surface, at least 84 points tall: a symbol on a round badge, a title, one line on what is there, and an arrow. For the few destinations of a menu sheet, such as Settings, Notes and Help. It is read aloud as the title, then the line: "Notes. 3 this week".

<!-- example: menu-tiles -->

```tsx
<Stack>
  <MenuTile icon="note" title="Notes" line="3 this week" area="notes" onPress={openNotes} />
  <MenuTile icon="settings" title="Settings" line="Units and reminders" onPress={openSettings} />
</Stack>
```

With `area` the badge takes that area's block and the symbol its mark colour, so the tiles can be told apart at a glance. Without it the badge is the quiet fill with an ink symbol.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `icon` | `IconName` | required | The symbol on the badge, by its name in `ICONS`. |
| `title` | `string` | required | The name of the place. |
| `line` | `string` | required | One short line on what is there. |
| `onPress` | `() => void` | required | Called when the tile is tapped. |
| `area` | `Area` | none | Colours the badge with that area's block and the symbol with its mark colour. |
| `hint` | `string` | none | A spoken line that says what a tap does. |

**Do** make the line say what is there now: "3 this week", "Next: Sat 10:00". **Don't** use tiles for a long list of like things: that is a `ListGroup` of `GroupRow`s.
