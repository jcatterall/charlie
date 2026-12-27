# Timeline

A timeline shows events in time order down a line, both what has happened and what is to come.

<!-- example: timeline -->

```tsx
const done = (
  <Button
    label="Done"
    kind="ok"
    size="sm"
    onPress={() => markDone(repot.id)}
  />
);

<Timeline>
  <TimelineItem
    time="07:40"
    title="Watered basil"
    subtitle="250 ml"
    area="water"
    onPress={() => edit(watering.id)}
  />
  <TimelineItem
    time="08:00"
    title="Repot the fern"
    subtitle="Not done yet"
    kind="overdue"
    area="sow"
    action={done}
  />
  <TimelineNow />
  <TimelineItem
    time="16:00"
    title="Prune the roses"
    kind="upcoming"
    area="prune"
  />
</Timeline>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The `TimelineItem`s, and at most one `TimelineNow`. |

### Good to know

For a list with no order in time, such as plants by name, use a `ListGroup`.

## TimelineItem

A `TimelineItem` is one event. The dot's shape shows its state, so its colour is free to show which area it belongs to.

```tsx
<TimelineItem
  time="07:40"
  title="Watered basil"
  subtitle="250 ml"
  area="water"
  onPress={edit}
/>
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | What happened or is to come. |
| `time` | `string` | none | The time or day in the left column. Leave it out when the subtitle says when, and then leave it out of every row. |
| `subtitle` | `string` | none | A figure or status under the title. |
| `note` | `string \| null` | none | Something the person wrote about it, shown in quotation marks. |
| `kind` | `TimelineKind` | `'done'` | `'done'`, `'upcoming'` or `'overdue'`: sets the dot's shape. An overdue row's subtitle is ink and a little bolder. |
| `area` | `Area` | none | An [area](../areas-and-shapes.md), one kind of thing your app shows. Colours the dot in that area's mark colour. Grey without it. |
| `action` | `ReactNode` | none | A small button on the right, such as "Done", reached separately from the row. |
| `onPress` | `() => void` | none | Makes the row a button. |
| `label` | `string` | time, title, subtitle, note | What a screen reader says for the row. |
| `hint` | `string` | none | What a tap does, for a screen reader. |
| `wideTime` | `boolean` | none | A wider left column (96 points instead of 52), for a day instead of a time. Use it on every row or none. |

### Kinds

| `kind` | Dot | Subtitle |
|---|---|---|
| `done` | A filled dot | What happened: "250 ml" |
| `upcoming` | A ring | When: "Due 16:00", "Tomorrow, 08:00" |
| `overdue` | A dot inside a ring | A plain fact, a little bolder: "Not done yet" beside its time, or "Was due 08:00" |

### Good to know

- **A screen reader** hears one sentence: "07:40, Watered basil, 250 ml". It reaches the `action` button on its own.
- **At large text sizes**, the time moves onto its own line above the title.
- **A list across many days**: pass the day as `time` and set `wideTime`. The list then needs no header for each date.

```tsx
<TimelineItem
  wideTime
  time="Mon 7 Dec"
  title="Sowed tomatoes"
  subtitle="2 trays"
  area="sow"
/>
```

## TimelineNow

`TimelineNow` is the line between what has happened and what is to come, in the accent colour with its word ("Now"). It is one screen-reader stop, read as its `label`.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | `'Now'` | The word on the line. |
| `noTime` | `boolean` | none | Matches rows drawn without a time column: the word follows the dot. |

**Types:** `TimelineKind` is `'done' | 'upcoming' | 'overdue'`.

**Do**
- State timing as a plain fact: "Was due 08:00".
- Leave `TimelineNow` out when it would sit at either end of the list, where it divides nothing.
- Put the newest first in a log of the past, and the soonest first in a list of what is to come.

**Don't**
- Write "late", "missed" or "overdue", show a count that grows ("Overdue 7h"), or use a warning colour.
- Show the time twice, in the left column and again in the subtitle.

### Good to know

- The word sits in the time column. With `noTime`, or at large text sizes, it follows the dot instead.
- It has no wide form, so next to rows that use `wideTime` its dot does not line up with their line.
