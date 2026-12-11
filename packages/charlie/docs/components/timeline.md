# Timeline

Events in order down a rail: a time on the left, a node on the rail, the entry on the right. Use the same component for what has happened and what is to come, so both read the same way.

<!-- example: timeline -->

```tsx
<Timeline>
  <TimelineItem time="07:40" title="Watered basil" subtitle="250 ml" area="water" onPress={() => edit(a.id)} />
  <TimelineItem title="Repot the fern" subtitle="Was due 08:00" kind="overdue" area="sow"
    action={<Button label="Done" kind="ok" size="sm" onPress={() => done(b.id)} />} />
  <TimelineNow />
  <TimelineItem time="16:00" title="Feed tomatoes" kind="upcoming" area="feed" />
</Timeline>
```

## TimelineItem

The node's shape says the state, so its colour is free to say which area it belongs to.

| `kind` | Node | Words |
|---|---|---|
| `done` | A filled dot | What happened: "250 ml" |
| `upcoming` | A ring | When: "Due 16:00", "Tomorrow, 08:00" |
| `overdue` | A dot inside a ring | A plain fact, set a little bolder: "Was due 08:00" |

A row is read aloud as one sentence: its time, title, subtitle and note. A row with `onPress` is a button; its `action` is a separate button beside it, so a screen reader reaches both. An item alone in its list draws no rail. At large text sizes the time moves onto its own line above the title.

For a list across many days, pass the day as `time` with `wideTime` ("Today", "Mon 7 Dec"), so the list needs no header for each date.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `title` | `string` | required | What happened or is to come. |
| `time` | `string` | none | The time or day in the left column. Leave it out when the subtitle says when. |
| `subtitle` | `string` | none | A figure or status under the title. |
| `note` | `string \| null` | none | Something the person wrote about it, shown in quotation marks. |
| `kind` | `'done' \| 'upcoming' \| 'overdue'` | `'done'` | The node's shape. |
| `area` | `Area` | none | Colours the node in that area's mark. Without it the node is grey. |
| `action` | `ReactNode` | none | A small button on the right, such as "Done". |
| `onPress` | `() => void` | none | Makes the row a button. |
| `label` | `string` | time, title, subtitle, note | What a screen reader says for the row. |
| `hint` | `string` | none | What a tap does, for a screen reader. |
| `wideTime` | `boolean` | none | A wider left column, for a day in place of a time. |

## TimelineNow

The line between what has happened and what is to come, in the accent colour with its word.

### Props

| Prop | Type | Default | Use |
|---|---|---|---|
| `label` | `string` | `'Now'` | The word on the line. |
| `noTime` | `boolean` | none | Matches rows drawn without a time column: the word follows the dot. |

**Do**
- State timing as a plain fact: "Was due 08:00".
- Leave `TimelineNow` out when it would sit at either end of the list, where it divides nothing.
- Put the newest first in a log of the past, and the soonest first in a list of what is to come.

**Don't**
- Write "late", "missed" or "overdue", show a count that grows ("Overdue 7h"), or use a warning colour.
- Say the time twice, in the left column and again in the subtitle.
- Use a timeline for a list with no order in time: that is a `ListGroup`.
