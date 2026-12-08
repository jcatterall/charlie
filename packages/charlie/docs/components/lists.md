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

## ListRow

A label on the left and a value on the right, with an optional grey `detail` line under the label. It is a button only when it has `onPress`.

```tsx
<ListRow label="Longest gap" value="3h" detail="Tue, 00:53" />
```

**Do**
- Put the figure on the right and its when under the label.
- Give a tappable row a `label` that makes sense read alone, such as "Edit Basil".

**Don't**
- Chain figures with commas in one line.
- Put cards inside a list group, or a list group inside a card.
