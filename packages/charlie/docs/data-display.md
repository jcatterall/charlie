# Data display

Show figures and charts that state facts, judge nobody, and can be read by everyone.

The components are on [Figures and charts](components/figures-and-charts.md) and [Timeline](components/timeline.md).

## A figure never stands alone

"24" means little. "24, was 19" means something. Put the person's usual figure, or the period before, beside every one.

- **Keep it muted**, never coloured. A change is not good or bad by itself.
- **An arrow says which way it moved**, muted too. Within about 5%, use an equals sign.
- **Write it short**: "Was 19", "Usually 3 a week".

```tsx
<FigureCard
  title="Waterings"
  value="24"
  unit="this week"
  comparison="Was 19"
  direction="up"
  area="water"
/>
```

<!-- example: do-dont-figure -->

**Do**
- Measure against the person's own past.

**Don't**
- Show a target they did not set, or words such as "Good", "Low" or "Behind".

## Compare like with like

- **Cut earlier periods at the same point.** Today so far is compared with earlier days up to now, not whole days.
- **Leave out of an average what would skew it**: today, and days with nothing recorded.
- **Too little history? Say so in words.** That means fewer than three whole days, or no earlier period.

```tsx
<FigureCard
  title="Waterings"
  value="2"
  unit="so far today"
  comparison={
    history.days < 3
      ? 'Not enough history yet'
      : `Usually ${usualByNow} by now`
  }
  area="water"
/>
```

## Describe, never advise

A highlight says what happened, the figure, and when: "Longest gap, 6 days, in March." Never whether that is good, or what to do.

- **Not notable? Leave it out.**
- **A guess never outranks a fact.** Draw it paler (`soft`), word it as a guess ("Around 20:30"), and never larger than what was recorded.
- **Guidance from elsewhere is named and linked**, kept apart, and never colours or words the person's own figures.

## One way to write each value

Write one helper for each kind of value, and use it everywhere.

| Value | One way | Not |
|---|---|---|
| A duration | "< 1m", "29m", "2h 44m" | "00:29", "2.7 hours" |
| A moment | "Today, 14:00", "Sun, 20:00", "Tue 24 Nov, 08:30" | "14:00 today", "24/11" |
| An average | "4.9 a day"; a decimal only when it is not zero ("5") | "4.90", "5.0" |
| A comparison | "Was 9.7 a day" | "+12% vs last week" |
| A row in a log | The kind, the value, then detail after a comma: "Watered 250 ml, rainwater" | "Watered: 250ml (rainwater)" |
| A unit | The person's own choice, from one helper | A unit typed into a string |

```ts
// One helper for each kind of value, used on every screen.
export const duration = (mins: number) =>
  mins < 1
    ? '< 1m'
    : mins < 60
      ? `${mins}m`
      : `${Math.floor(mins / 60)}h ${mins % 60}m`;
export const perDay = (n: number) =>
  `${Number.isInteger(n) ? n : n.toFixed(1)} a day`;
```

Figures that change or line up use tabular digits (`variant="number"`), so they never shift sideways.

## Charts

| To show | Use |
|---|---|
| Figures over days or weeks | `BarChart` |
| One measure taken now and then, such as a plant's height | `LineChart` |
| Spans along one day, such as sun on a bed | `RangeBar` |
| Parts of a whole, such as tap water and rainwater | `SplitBar` |

- **One bar a day**, or one a week over a long run.
- **One scale a chart.** Charts of a day share one axis, midnight to midnight, with ticks at 00, 06, 12 and 18, so rows line up.
- **Tap a bar to read its value** in the band above. Nothing floats over the bars, and no hint says so.
- **Title a chart with what and how**: "Waterings a day". Say the range once, in the page's title row.
- **Charts sit on a plain card**, in the area's mark colour, with its badge beside the title.
- **An unfinished period keeps its full colour** and gains a dashed outline. Something expected is the outline alone. A paler bar would fall below 3:1 contrast.
- **"How much" is one hue in steps**, with a key that names both ends: "Rarely" to "Often".

```tsx
<Card>
  <Stack gap="sm">
    <Row>
      <MarkBadge area="water" />
      <Text variant="bodyStrong">Waterings a day</Text>
    </Row>
    <BarChart area="water" average={3.4} bars={bars} />
    <ChartLegend
      items={[
        { label: 'Watered', area: 'water' },
        { label: 'Average', mark: 'dash' },
      ]}
    />
  </Stack>
</Card>
```

## Every chart can be read without seeing it

- **Each bar has a spoken sentence** with its day and figure: "Tuesday 3 November, 4 waterings".
- **A picture has one sentence in its place** that says what it adds up to.
- **The same figures are on the page as a list**, which also helps anyone who cannot hit a thin bar.
- **Series differ in shape and name**, not colour alone.

```tsx
<ListGroup>
  {days.map((d) => (
    <ListRow key={d.date} label={d.dayName} value={`${d.count}`} />
  ))}
</ListGroup>
```

## Lists of figures

- **The figure sits on the right.** When it happened goes on a grey line under the label. Never chain figures with commas.
- **Several figures a day go in aligned columns**, in a `DayTable`, and each row is read aloud as one sentence.
- **Write zero, in muted text**, in a table of days. An empty page is an `EmptyState`, never a chart of zeros.

```tsx
<ListRow
  label="Longest gap"
  value="6 days"
  detail="From Tue 3 Mar"
/>
```
