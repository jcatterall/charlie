# Empty states

Say what is missing in a few words, and carry the button that adds it.

The component is [`EmptyState`](components/feedback.md#emptystate).

## What an empty page holds

1. **A still drawing on a block of the area's colour**, made from the app's own shapes in outline.
2. **What is missing, and for when**, in a few words: "No plants yet", "Nothing watered this week".
3. **One short line**, plain rather than cute, or none.
4. **The button that adds it**, when the page is a place to add things.

<!-- example: empty-state -->

```tsx
{plants.length ? (
  <PlantList plants={plants} />
) : (
  <EmptyState
    area="water"
    title="No plants yet"
    line="Add one to start watering."
    action={{ label: 'Add plant', onPress: addPlant }}
  />
)}
```

`art` picks one of eight still drawings, by what is missing. Leave it out, as here, to draw the area's own shape. [See the eight drawings](components/feedback.md#the-drawings).

## What to say

| Case | Title | Line |
|---|---|---|
| Nothing has ever been added | "No plants yet" | "Add one to start watering." |
| Nothing in this period | "Nothing watered this week" | "The rain did the work." |
| A filter matches nothing | "No plants match" | None; keep the filter on screen |
| Too little history for a chart | "Not enough history yet" | "Charts start after three days." |
| It could not load | Not an empty state: a `Notice` that starts "Could not" | |

**Do**
- Say what is missing and for when.

**Don't**
- Say what the person has not done ("You haven't added any plants"), or tell them off for it.

## What never to show

- **No sample entries.** A made-up "Basil, watered today" reads as real.
- **No empty charts or rows of zeros.** They show nothing but how little there is.
- **No spinner that never ends.** If loading finished with nothing, say that nothing is there.
- **No faces on the shapes**, and no mascot.

<!-- example: do-dont-empty -->

## One way to add

- **A page that lists things has one Add button**, in the same place on every such page: the top right of the header.
- **Its empty state carries the same action as a button**, so the first thing can be added from the middle of the screen.
- **A page that only shows things has no Add**, and its empty state has no button.

```tsx
<Screen tabs>
  <Header
    title="Plants"
    right={<Button label="Add" size="sm" onPress={addPlant} />}
  />
  {plants.length ? (
    <PlantList plants={plants} />
  ) : (
    <EmptyState
      area="sow"
      title="No plants yet"
      action={{ label: 'Add plant', onPress: addPlant }}
    />
  )}
</Screen>
```

## An empty part of a full page

A section that is empty inside a full page gets one muted line, not a drawing: "Nothing due today". A filtered list gets a line for the filter it is on: "No herbs". Leave out a section that is never useful when empty.

```tsx
<Section title="Due today">
  {due.length ? (
    <DueList items={due} />
  ) : (
    <Text tone="muted">Nothing due today</Text>
  )}
</Section>
```

Use `EmptyState` when the whole page is empty, and one muted `Text` line when only one section is.

## Motion

The drawing is still. If an app draws its own moving picture, it moves slowly and has a complete still version for Reduce Motion.
