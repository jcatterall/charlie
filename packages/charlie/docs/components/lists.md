# Lists

Lists show several things of the same kind, such as plants, settings or recent notes, as rows on one rounded card.

A `ListGroup` holds the rows, with thin lines between them, set in to the rows' margin, like a grouped iOS list. Its rows are `GroupRow`, `ListRow`, `Disclosure` or rows of your own. Use a `ListGroup` for things of one kind, and a `Card` for mixed content.

| Row | Use it for | Example |
|---|---|---|
| `GroupRow` | One thing in a list, often one that opens | "Basil · Every 3 days" |
| `ListRow` | A label and its value | "Longest gap: 3h" |
| `Disclosure` | Detail few people need, opened in place | "How this is counted" |
| `SettingRow` | A setting's name beside its control | "Temperature: °C or °F" |
| `MenuTile` | One of a few places to go, on a menu sheet | "Notes · 3 this week" |

Rows on this page are at least 52 points tall. Their words wrap onto more lines rather than being cut off with an ellipsis.

<!-- example: list-group -->

When a row is removed it fades, and the rows under it slide up into its place. An Undo slides them back. Give each row a `key` of its own item, such as `key={plant.id}`; with none, the list cannot tell which row left. With Reduce Motion on, rows change places at once. Pass `glide` when rows leave another way, such as by a button on the page they open.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The rows. A thin line is drawn above every row but the first. |
| `glide` | `boolean` | on when a row has `onRemove` | Whether rows slide as others come and go. |

## useStillRows

A tap that sorts a list again, such as "Done" moving a task to the end, puts another row under the finger. A second tap then lands on the wrong one. `useStillRows` keeps the rows still while someone is tapping them.

```tsx
const { rows, hold, settled } = useStillRows(sortedIds);

<ListGroup glide>
  {rows.map((id) => (
    <GroupRow key={id} title={tasks[id].name} onPress={() => { if (!settled(id)) return; hold(); finish(id); }} />
  ))}
</ListGroup>
```

- **`rows`** are the ids to draw, in order.
- **`hold()`** keeps every row in its place until a second has passed with no further tap.
- **`settled(id)`** is false for a moment after that row has moved, for whatever reason. Ignore a tap then.
- **`placed(y)`** is for a list that things above it come and go from. Give it to `onLayout` of the view round the list. When the list has moved, no row is settled for a moment.

| Option | Type | Default | Use |
|---|---|---|---|
| `divider` | `string` | none | The id of a line among the rows, which keeps its place with them. |
| `holdMs` | `number` | `1000` | How long the rows wait after the last tap. |
| `movedMs` | `number` | `320` | How long a row that has moved is not settled. |

## GlidingRow

Goes round a row of a list that is sorted again while it is looked at, with the row's `key` on it. Outside a `ListGroup`, it is what `glide` is inside one. The row slides to its new place in 280 ms, before `useStillRows` lets it be tapped.

```tsx
const { rows } = useStillRows(sortedIds);
const leaps = useLeaping(rows);

{rows.map((id) => (
  <GlidingRow key={id} leaps={leaps.includes(id)}><GroupRow title={tasks[id].name} /></GlidingRow>
))}
```

A row that passes others would slide over them. With `leaps` it fades out and comes back in its new place while the rest make room. `useLeaping(rows)` gives the rows that should: the fewest that passed the others when the list was last sorted.

| Prop | Type | Default | Use |
|---|---|---|---|
| `leaps` | `boolean` | `false` | Fades out and in at the new place, where it would pass other rows. |
| `line` | `boolean` | none | Draws a thin line above the row, which moves with it. |
| `children` | `ReactNode` | required | The row. |

## GroupRow

A `GroupRow` shows one thing in a list. It has an area's badge (or a colour dot, or a small photo), a title, an optional detail line and value, and an arrow when it opens something.

```tsx
<ListGroup>
  <GroupRow title="Basil" subtitle="Every 3 days" area="water" onPress={() => openPlant('basil')} />
  <GroupRow title="Tomatoes" subtitle="Every day" area="water" onPress={() => openPlant('tomatoes')}
    onRemove={() => removePlant('tomatoes')} />
</ListGroup>
```

A screen reader hears the row as one sentence of its title, detail and value: "Basil, Every 3 days". Pass `label` to say something else. A row with `trailing` leaves the value out of the sentence, because the control takes its place. A row with no `onPress` is plain text read as one stop, never a disabled button.

### With a photo

With `image`, the row starts with a 44-point photo in place of the badge. Use it for a list where each thing has its own picture. Pass `null` for a row with no photo yet. The row keeps the photo's space, so the rows stay in line. That space is the quiet fill colour, or, with `area`, the area's block and shape. The same placeholder shows while a photo loads, and stays if it fails.

<!-- example: list-photos -->

```tsx
<ListGroup>
  <GroupRow title="Basil" subtitle="Sown 2 May" image={{ uri: basil.photoUri }} area="sow" onPress={() => openPlant('basil')} />
  <GroupRow title="Fern" subtitle="No photo yet" image={null} area="sow" onPress={() => openPlant('fern')} />
</ListGroup>
```

### A row that adds, or has its own button

When a tap adds something or does a job, rather than opening a page, hide the arrow with `chevron={false}`.

`trailing` puts a small control at the row's end in place of `value`, such as a small button. It sits beside the row, not inside it. A tap on it never opens the row, and a screen reader reaches each one on its own. Give the control a label that makes sense alone: "Add fern", not "Add".

<!-- example: list-trailing -->

```tsx
<ListGroup>
  <GroupRow title="Basil" subtitle="Herb" area="sow" chevron={false} onPress={() => addPlant('basil')} label="Add basil" />
  <GroupRow title="Fern" subtitle="Shade" area="sow" onPress={() => openPlant('fern')}
    trailing={<Button label="Add" size="sm" kind="secondary" accessibilityLabel="Add fern" onPress={() => addPlant('fern')} />} />
</ListGroup>
```

### Swipe to remove

With `onRemove`, the row can be swiped left to remove it, over a red strip that says "Remove".

- **Distance**: let go past 120 points and the row slides off and `onRemove` is called. A shorter pull slides back.
- **Screen reader**: the row gets "Remove" as an action.
- **A row that opens nothing** also shows a red "Remove" button at its end, 48 points to tap and read as "Remove Basil". So the swipe is never the only way.
- **A row that opens something** shows no button. Put its delete inside the page it opens.
- **Failure**: if `onRemove` returns a promise that rejects, the row slides back.

Removing asks nothing first. Show a toast with Undo instead. The swipe needs the `GestureHandlerRootView` from [Getting started](../getting-started.md).

<!-- example: group-row-remove -->

```tsx
<ListGroup>
  <GroupRow title="Basil" subtitle="Every 3 days" area="water"
    onRemove={() => { removePlant('basil'); toast({ message: 'Basil removed', area: 'water', undo: restoreBasil }); }} />
</ListGroup>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `RichText` | required | The row's main words: a string, or runs with italic for a botanical name. |
| `subtitle` | `RichText` | none | A muted detail line under the title, as a string or runs. |
| `area` | `Area` | none | Shows that area's badge. |
| `shape` | `Shape` | none | A different shape on the badge. |
| `tint` | `string` | none | The colour of the dot shown when there is no `area`. |
| `image` | `ImageSourcePropType \| null` | none | A 44-point photo in place of the badge. `null` keeps its space as a placeholder. |
| `value` | `string` | none | A short muted value on the right. Not drawn when `trailing` is given. |
| `trailing` | `ReactNode` | none | A small control at the row's end in place of `value`, such as `<Button size="sm">`. Reached separately from the row. |
| `onPress` | `() => void` | none | Makes the row a button and shows an arrow. |
| `chevron` | `boolean` | shown with `onPress` | The arrow at the row's end. Set `false` when a tap adds or does something rather than opening a page. |
| `label` | `string` | none | What a screen reader says, in place of the row's title, detail and value. |
| `onRemove` | `() => void \| Promise<unknown>` | none | Removes the row's item: by swiping left, by the screen reader's Remove action, or by the row's Remove button when it has no `onPress`. A promise that rejects puts the row back. |

**Do** show a toast with Undo once a row is removed. **Don't** ask "Are you sure?" first.

## ListRow

A `ListRow` shows a label on the left in muted text and a value on the right in bold. It can have a grey `detail` line under the label.

<!-- example: list-row -->

```tsx
<ListGroup>
  <ListRow label="Longest gap" value="3 days" detail="Tue to Fri" />
  <ListRow label="Units" value="Metric" onPress={openUnits} />
</ListGroup>
```

Use a `ListRow` for a fact and its value, such as a figure on a details page. Use a `GroupRow` for a thing in a list, with its badge or photo.

- **With `onPress`**, it is a button, and a screen reader reads the words it shows.
- **Without `onPress`**, it is one plain stop read as one sentence of label, value and detail: "Longest gap, 3 days, Tue to Fri". It is never a disabled button.
- **With `children` and no `onPress`**, it is not one stop. Its children keep their own names, so a button inside it is reached on its own.
- **At the largest text sizes** (1.6 times the usual size or more), the value moves under the label, so neither breaks mid-word.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `RichText` | required | The words on the left: a string, or runs with italic for a botanical name. |
| `value` | `string` | none | The figure or words on the right. |
| `detail` | `string` | none | A grey line under the label. |
| `onPress` | `() => void` | none | Makes the row a button, read from the words it shows. |
| `children` | `ReactNode` | none | Content on the right in place of `value`, such as an `IconButton`. Without `onPress`, it keeps its own names. |

**Do**
- Put the figure on the right and when it happened under the label.
- Make a tappable row's label and value make sense read together, such as "Units, Metric". That is what a screen reader says.

**Don't**
- Chain several figures with commas in one line.
- Put cards inside a list group, or a list group inside a card.

## Disclosure

A `Disclosure` is a row that opens more detail under itself, for something most people will not need. Use it alone or as a row of a `ListGroup`.

<!-- example: disclosure -->

```tsx
<ListGroup>
  <Disclosure title="How this is counted" detail="Whole days only">
    <Text variant="secondary" tone="muted">Today is left out until it is over, so a morning is never compared with a whole day.</Text>
  </Disclosure>
</ListGroup>
```

- **Screen reader**: it is announced as expanded or collapsed, and its `detail` line is also its spoken hint.
- **Motion**: its arrow turns and the detail fades in quickly. With Reduce Motion on, the detail appears at once.
- **State**: leave `open` out and it keeps its own state. Pass `open` and `onChange` when the screen holds the state.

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

A `SettingRow` shows a setting's name on the left and the control that sets it on the right, each taking half the width. The control keeps its own name, role and tap area.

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

**Do** use it for a short choice beside its name. **Don't** use it to show a value that cannot be changed here: use a `ListRow` for that.

## MenuTile

A `MenuTile` is a large row on its own surface for one place to go, at least 84 points tall. It has a symbol on a round badge, a title, one line on what is there, and an arrow. Use a few of them on a menu sheet, for places such as Settings, Notes and Help.

<!-- example: menu-tiles -->

```tsx
<Stack>
  <MenuTile icon="note" title="Notes" line="3 this week" area="notes" onPress={openNotes} />
  <MenuTile icon="settings" title="Settings" line="Units and reminders" onPress={openSettings} />
</Stack>
```

A screen reader reads the title, then the line: "Notes. 3 this week". With `area`, the badge uses that area's block colour and the symbol its mark colour, so the tiles are easy to tell apart. Without it, the badge is the quiet fill colour with an ink symbol.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `icon` | `IconName` | required | The symbol on the badge, by its name in `ICONS`. |
| `title` | `string` | required | The name of the place. |
| `line` | `string` | required | One short line on what is there. |
| `onPress` | `() => void` | required | Called when the tile is tapped. |
| `area` | `Area` | none | Colours the badge with that area's block colour and the symbol with its mark colour. |
| `hint` | `string` | none | A spoken line that says what a tap does. |

**Do** make the line say what is there now: "3 this week", "Next: Sat 10:00". **Don't** use tiles for a long list of things of one kind: use a `ListGroup` of `GroupRow`s.
