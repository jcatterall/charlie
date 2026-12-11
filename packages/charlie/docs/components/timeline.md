# Timeline

Events in order down a rail: a time on the left, a node on the rail, the entry on the right. Use the same component for what has happened and what is to come, so both read the same way.

<!-- example: timeline -->

```tsx
<Timeline>
  <TimelineItem time="07:40" title="Watered basil" subtitle="250 ml" area="water" onPress={() => edit(a.id)} />
  <TimelineItem time="08:00" title="Repot the fern" subtitle="Not done yet" kind="overdue" area="sow"
    action={<Button label="Done" kind="ok" size="sm" onPress={() => done(b.id)} />} />
  <TimelineNow />
  <TimelineItem time="16:00" title="Feed tomatoes" kind="upcoming" area="feed" />
</Timeline>
```

`Timeline` takes `TimelineItem`s as its children, with at most one `TimelineNow` between those that have happened and those to come. It tells each child whether it is first or last, so the rail starts at the first node and ends at the last.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `children` | `ReactNode` | required | The `TimelineItem`s, and at most one `TimelineNow`. |

## TimelineItem

The node's shape says the state, so its colour is free to say which area it belongs to.

| `kind` | Node | Words |
|---|---|---|
| `done` | A filled dot | What happened: "250 ml" |
| `upcoming` | A ring | When: "Due 16:00", "Tomorrow, 08:00" |
| `overdue` | A dot inside a ring | A plain fact, set a little bolder: "Not done yet" beside its time, or "Was due 08:00" |

A row is read aloud as one sentence: its time, title, subtitle and note ("07:40, Watered basil, 250 ml"). A row with `onPress` is a button at least 52 points tall. A row without it is one plain stop read the same way, never a disabled button. Its `action` sits outside the row, so a screen reader reaches it as a separate button. An item alone in its list draws no rail. Text wraps rather than being cut short, and at large text sizes the time moves onto its own line above the title.

A row without `time` has no time column, so its node sits further left than the nodes of rows with one. Give every row in one timeline a `time`, or none.

For a list across many days, pass the day as `time` with `wideTime` ("Today", "Mon 7 Dec"), so the list needs no header for each date.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | What happened or is to come. |
| `time` | `string` | none | The time or day in the left column. Leave it out when the subtitle says when, and then leave it out of every row. |
| `subtitle` | `string` | none | A figure or status under the title. |
| `note` | `string \| null` | none | Something the person wrote about it, shown in quotation marks. |
| `kind` | `TimelineKind` | `'done'` | `'done'`, `'upcoming'` or `'overdue'`: the node's shape. An overdue row's subtitle is ink and a little bolder. |
| `area` | `Area` | none | Colours the node in that area's mark. Without it the node is grey. |
| `action` | `ReactNode` | none | A small button on the right, such as "Done", reached separately from the row. |
| `onPress` | `() => void` | none | Makes the row a button. |
| `label` | `string` | time, title, subtitle, note | What a screen reader says for the row. |
| `hint` | `string` | none | What a tap does, for a screen reader. |
| `wideTime` | `boolean` | none | A wider left column (96 points rather than 52), for a day in place of a time. Use it on every row or none. |

## TimelineNow

The line between what has happened and what is to come, in the accent colour with its word. It is one screen-reader stop, read as its `label`. The word sits in the time column; with `noTime`, or at large text sizes, it follows the dot instead. It has no wide form, so with rows that use `wideTime` its dot does not line up with their rail.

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
- Say the time twice, in the left column and again in the subtitle.
- Use a timeline for a list with no order in time: that is a `ListGroup`.
