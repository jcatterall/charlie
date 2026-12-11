# Empty states

A page with nothing on it is still a page. It says what is missing, in a few words, and carries the button that adds it. The component is `EmptyState`, on the [Feedback](components/feedback.md) page.

## The shape of an empty page

1. **A still drawing on a block of the area's colour**, made from the app's own shapes in outline.
2. **What is missing and for when**, in a few words: "No plants yet", "Nothing watered this week".
3. **One short line**, dry rather than cute, or none.
4. **The button that adds it**, where the page is a place to add things.

<!-- example: empty-state -->

```tsx
{plants.length ? <PlantList plants={plants} /> : (
  <EmptyState art="day" area="water" title="No plants yet" line="Add one to start watering."
    action={{ label: 'Add plant', onPress: addPlant }} />
)}
```

`art` picks one of eight drawings, by what is missing: `day` (an empty day), `trend` (too little to compare), `round` (something that repeats), `month` (a calendar), `sheets` (notes or documents), `wait` (not yet), `move` (importing) and `play` (things people make for themselves). Leave it out to draw the area's own shape. `day`, `move` and `play` are made of three shapes, the theme's first three areas unless given `shapes`. The drawing is still, so it is the same with Reduce Motion on.

## What to say

| Case | Title | Line |
|---|---|---|
| Nothing has ever been added | "No plants yet" | "Add one to start watering." |
| Nothing in this period | "Nothing watered this week" | "The rain did the work." |
| A filter matches nothing | "No plants match" | none; keep the filter on screen |
| Not enough history for a chart | "Not enough history yet" | "Charts start after three days." |
| It could not load | Not an empty state: a `Notice` that starts "Could not" | |

**Do** say what is missing and for when. **Don't** say what the person has not done ("You haven't added any plants"), or tell them off for it.

## What never to show

- **No sample entries.** A made-up "Basil, watered today" reads as real.
- **No empty charts or rows of zeros.** A chart with nothing in it is a drawing of failure.
- **No spinner that never ends.** If loading finished with nothing, say nothing is there.
- **No faces on the shapes**, and no mascot.

<!-- example: do-dont-empty -->

## One way to add

- **A page that lists things has one Add**, in the same place on every such page: the top right of the header.
- **Its empty state carries the same action as a button**, so the first thing can be added from the middle of the screen.
- **A page that only reads has no Add**, and its empty state has no button.

```tsx
<Screen tabs>
  <Header title="Plants" right={<Button label="Add" size="sm" onPress={addPlant} />} />
  {plants.length ? <PlantList plants={plants} /> : (
    <EmptyState area="sow" title="No plants yet" action={{ label: 'Add plant', onPress: addPlant }} />
  )}
</Screen>
```

## Each part of a page

A section that is empty inside a full page gets one muted line, not a drawing: "Nothing due today". A filtered list gets a line for the filter it is on: "No herbs". Leave out a section that is never useful empty.

```tsx
<Section title="Due today">
  {due.length ? <DueList items={due} /> : <Text tone="muted">Nothing due today</Text>}
</Section>
```

## Motion

The drawing is still. If an app's own drawing moves, it moves slowly, and has a complete still version for Reduce Motion.
