# Lists

A list of like things is one `ListGroup`: rows on one rounded card with thin lines between them, like a grouped iOS list. Cards are for mixed content.

<!-- example: list-group -->

## GroupRow

An area's badge (or a colour dot, or a small photo), a title, an optional detail line and value, and an arrow when it opens something.

```tsx
<ListGroup>
  <GroupRow title="Basil" subtitle="Every 3 days" area="water" onPress={open} />
  <GroupRow title="Tomatoes" subtitle="Every day" area="water" onPress={open} onRemove={() => remove(id)} />
</ListGroup>
```

A screen reader hears the row as one sentence of what it shows, "Basil, Every 3 days". Give `label` to say something else. A row with no `onPress` is plain text read as one stop, never a button switched off.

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

With `onRemove`, the row can be swiped left to remove it, over a red strip that names the action, and a screen reader gets "Remove" as an action on the row. A row that opens nothing also shows a red "Remove" button at its end, so the swipe is never the only way; a row that opens something keeps its delete inside what it opens. Removing asks nothing: show a toast with Undo. If `onRemove` returns a promise that rejects, the row slides back.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `RichText` | required | The row's main words: a string, or runs with italic for a botanical name. |
| `subtitle` | `RichText` | none | A muted detail line under the title, a string or runs. |
| `area` | `Area` | none | Shows that area's badge. |
| `shape` | `Shape` | none | A picture on the badge in place of the area's own shape. |
| `tint` | `string` | none | The colour of a dot shown when there is no `area`. |
| `image` | `ImageSourcePropType \| null` | none | A 44-point photo in place of the badge. `null` keeps its space as a placeholder. |
| `value` | `string` | none | A short muted value on the right. |
| `trailing` | `ReactNode` | none | A small control at the row's end in place of `value`, such as `<Button size="sm">`. Reached separately from the row. |
| `onPress` | `() => void` | none | Makes the row a button and shows an arrow. |
| `chevron` | `boolean` | shown with `onPress` | The arrow at the row's end. `false` for a row whose tap adds or does something rather than opening a page. |
| `label` | `string` | none | What a screen reader says, in place of the row's sentence of title, detail and value. |
| `onRemove` | `() => void \| Promise<unknown>` | none | Removes the row's item when the row is swiped left, or with the row's Remove button when it opens nothing. A promise that rejects puts the row back. |

**Do** show a toast with Undo once a row is removed. **Don't** ask "Are you sure?" first.

## ListRow

A label on the left and a value on the right, with an optional grey `detail` line under the label. It is a button only when it has `onPress`; without one it is read as one sentence, "Longest gap, 3h, Tue, 00:53". At the largest text sizes the value moves under the label, so neither breaks mid-word.

```tsx
<ListRow label="Longest gap" value="3h" detail="Tue, 00:53" />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `RichText` | required | The words on the left: a string, or runs with italic for a botanical name. |
| `value` | `string` | none | The figure or words on the right. |
| `detail` | `string` | none | A grey line under the label. |
| `onPress` | `() => void` | none | Makes the row a button. |
| `children` | `ReactNode` | none | Content on the right in place of `value`. |

**Do**
- Put the figure on the right and its when under the label.
- Give a tappable row a `label` that makes sense read alone, such as "Edit Basil".

**Don't**
- Chain figures with commas in one line.
- Put cards inside a list group, or a list group inside a card.

## Disclosure

A row that opens more detail under itself, in place, for something most people will not need. It is announced as expanded or collapsed, and its arrow turns. The detail fades in quickly; with Reduce Motion on it is there at once.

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
| `open` | `boolean` | none | Whether it is open, when the screen holds the state. |
| `onChange` | `(open: boolean) => void` | none | Called with the new state on each tap. |

**Do** keep what everyone needs outside it. **Don't** hide a form's required field, an error or the main action inside one.

## MenuTile

A place to go, as a large row on its own surface: a symbol on a round badge, a title, one line on what is there, and an arrow. For the few destinations of a menu sheet, such as Settings, Notes and Help. It is read aloud as the title, then the line.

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
