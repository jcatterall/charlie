# Lists

A list of like things is one `ListGroup`: rows on one rounded card with thin lines between them, like a grouped iOS list. Cards are for mixed content.

<!-- example: list-group -->

## GroupRow

An area's badge (or a colour dot), a title, an optional detail line and value, and an arrow when it opens something.

```tsx
<ListGroup>
  <GroupRow title="Basil" subtitle="Every 3 days" area="water" onPress={open} />
  <GroupRow title="Tomatoes" subtitle="Every day" area="water" onPress={open} onRemove={() => remove(id)} />
</ListGroup>
```

With `onRemove`, the row can be swiped left to remove it, over a red strip that names the action, and a screen reader gets "Remove" as an action on the row. Removing asks nothing: show a toast with Undo. If `onRemove` returns a promise that rejects, the row slides back.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | The row's main words. |
| `subtitle` | `string` | none | A muted detail line under the title. |
| `area` | `Area` | none | Shows that area's badge. |
| `shape` | `Shape` | none | A picture on the badge in place of the area's own shape. |
| `tint` | `string` | none | The colour of a dot shown when there is no `area`. |
| `value` | `string` | none | A short muted value on the right. |
| `onPress` | `() => void` | none | Makes the row a button and shows an arrow. |
| `label` | `string` | none | What a screen reader says, in place of `title`. |
| `onRemove` | `() => void \| Promise<unknown>` | none | Removes the row's item when the row is swiped left. A promise that rejects puts the row back. |

**Do** show a toast with Undo once a row is removed. **Don't** ask "Are you sure?" first.

## ListRow

A label on the left and a value on the right, with an optional grey `detail` line under the label. It is a button only when it has `onPress`.

```tsx
<ListRow label="Longest gap" value="3h" detail="Tue, 00:53" />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | required | The words on the left. |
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
