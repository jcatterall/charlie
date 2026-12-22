# Timeline

A timeline shows events in time order down a line: the time on the left, a dot on the line, and the entry on the right. Use the same component for what has happened and what is to come, so both read the same way.

<!-- example: timeline -->

```tsx
<Timeline>
  <TimelineItem time="07:40" title="Watered basil" subtitle="250 ml" area="water" onPress={() => edit(watering.id)} />
  <TimelineItem time="08:00" title="Repot the fern" subtitle="Not done yet" kind="overdue" area="sow"
    action={<Button label="Done" kind="ok" size="sm" onPress={() => markDone(repot.id)} />} />
  <TimelineNow />
  <TimelineItem time="16:00" title="Prune the roses" kind="upcoming" area="prune" />
</Timeline>
```

`Timeline` takes `TimelineItem`s as its children, with at most one `TimelineNow` between what has happened and what is to come. It tells each child whether it is first or last, so the line starts at the first dot and ends at the last.

Use a timeline for things in time order. For a list with no order in time, such as plants by name, use a `ListGroup`.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The `TimelineItem`s, and at most one `TimelineNow`. |

## TimelineItem

A `TimelineItem` is one event. The dot's shape shows its state, so the dot's colour is free to show which area it belongs to.

| `kind` | Dot | Subtitle |
|---|---|---|
| `done` | A filled dot | What happened: "250 ml" |
| `upcoming` | A ring | When: "Due 16:00", "Tomorrow, 08:00" |
| `overdue` | A dot inside a ring | A plain fact, a little bolder: "Not done yet" beside its time, or "Was due 08:00" |

**For screen readers**, a row is read as one sentence: its time, title, subtitle and note ("07:40, Watered basil, 250 ml").
- A row with `onPress` is a button at least 52 points tall.
- A row without `onPress` is one plain stop read the same way, never a disabled button.
- The `action` button sits outside the row, so a screen reader reaches it as a separate button.

**Layout.**
- An item alone in its list draws no line.
- Text wraps rather than being cut short. At large text sizes the time moves onto its own line above the title.
- A row without `time` has no time column, so its dot sits further left than in rows with one. Give every row in a timeline a `time`, or none.

**A list across many days.** Pass the day as `time` and set `wideTime` ("Today", "Mon 7 Dec"). The list then needs no header for each date:

```tsx
<TimelineItem wideTime time="Mon 7 Dec" title="Sowed tomatoes" subtitle="2 trays" area="sow" />
```

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | What happened or is to come. |
| `time` | `string` | none | The time or day in the left column. Leave it out when the subtitle says when, and then leave it out of every row. |
| `subtitle` | `string` | none | A figure or status under the title. |
| `note` | `string \| null` | none | Something the person wrote about it, shown in quotation marks. |
| `kind` | `TimelineKind` | `'done'` | `'done'`, `'upcoming'` or `'overdue'`: sets the dot's shape. An overdue row's subtitle is ink and a little bolder. |
| `area` | `Area` | none | Colours the dot in that area's mark colour. Grey without it. |
| `action` | `ReactNode` | none | A small button on the right, such as "Done", reached separately from the row. |
| `onPress` | `() => void` | none | Makes the row a button. |
| `label` | `string` | time, title, subtitle, note | What a screen reader says for the row. |
| `hint` | `string` | none | What a tap does, for a screen reader. |
| `wideTime` | `boolean` | none | A wider left column (96 points instead of 52), for a day instead of a time. Use it on every row or none. |

## TimelineNow

`TimelineNow` is the line between what has happened and what is to come, in the accent colour with its word ("Now"). It is one screen-reader stop, read as its `label`.

- The word sits in the time column. With `noTime`, or at large text sizes, it follows the dot instead.
- It has no wide form, so next to rows that use `wideTime` its dot does not line up with their line.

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
