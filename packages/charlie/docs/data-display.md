# Data display

Use this page to show figures and charts that state facts without judging them, and that everyone can read, including people using a screen reader. The components are on [Figures and charts](components/figures-and-charts.md) and [Timeline](components/timeline.md).

## A figure never stands alone

"24" means little. "24, was 19" means something. Put the person's own usual figure, or the period before, beside every figure.

- **The comparison is muted text**, never coloured, because a change is not good or bad by itself.
- **An arrow says which way it moved**, in the same muted colour. Use an equals sign when the change is too small to matter, within about 5%.
- **Write it short**: "Was 19", "Usually 3 a week".

```tsx
<FigureCard title="Waterings" value="24" unit="this week" comparison="Was 19" direction="up" area="water" />
```

<!-- example: do-dont-figure -->

**Do** use the person's own past as the measure. **Don't** show a lone figure, a target the person did not set, or words such as "Good", "Low" or "Behind".

## Compare like with like

- **Compare a period that is not over with earlier periods cut at the same point.** Today so far is compared with earlier days up to the same time, not with whole days.
- **Leave out of an average what would skew it**: today, and days with nothing recorded.
- **No comparison without enough history.** With fewer than three whole days, or no earlier period, say so in words.

```tsx
<FigureCard title="Waterings" value="2" unit="so far today"
  comparison={history.days < 3 ? 'Not enough history yet' : `Usually ${usualByNow} by now`} area="water" />
```

## Describe, never advise

A highlight is a fact about a period: what happened, the figure, and when. "Longest gap, 6 days, in March." It never says whether that is good, or what to do.

- **Leave a highlight out when it is not notable.**
- **A guess never outranks a fact.** An estimate is drawn paler (`soft`), worded as a guess ("Around 20:30"), and never shown larger than what was recorded.
- **Guidance from elsewhere is named and linked.** Keep it apart from the person's own figures, and never let it colour or word them.

## One way to write each value

Decide once how each kind of value is written, write one helper for it, and use that helper everywhere.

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
export const duration = (mins: number) => (mins < 1 ? '< 1m' : mins < 60 ? `${mins}m` : `${Math.floor(mins / 60)}h ${mins % 60}m`);
export const perDay = (n: number) => `${Number.isInteger(n) ? n : n.toFixed(1)} a day`;
```

Figures that change or line up use tabular digits (`variant="number"`), so they do not shift sideways.

## Charts

- **Bars for figures over time**: one bar a day, or one a week over a long run.
- **A line for one measure taken now and then**, such as a plant's height, with the time between figures drawn to scale.
- **One scale a chart.** Charts of a day share one axis, midnight to midnight, with ticks at 00, 06, 12 and 18, so rows can be read against each other.
- **Tap a bar to read its value.** The tapped bar is named in the band above the bars. Nothing floats over the bars, and there is no "tap to see" hint.
- **Title a chart with what and how**: "Waterings a day". Say the range once, in the page's title row, not on each chart.
- **Charts sit on a plain card**, in the area's mark colour, with the area's badge beside the title.
- **A period that is not over keeps its full colour** and gains a dashed outline. Something expected is a dashed outline too. A paler bar would fall below 3:1 contrast.
- **"How much" is one hue in steps**, with a key that names both ends: "Rarely" to "Often".

```tsx
<Card>
  <Stack gap="sm">
    <Row><MarkBadge area="water" /><Text variant="bodyStrong">Waterings a day</Text></Row>
    <BarChart area="water" average={3.4} bars={bars} />
    <ChartLegend items={[{ label: 'Watered', area: 'water' }, { label: 'Average', mark: 'dash' }]} />
  </Stack>
</Card>
```

Use `BarChart` for figures over days or weeks, `LineChart` for one measure taken now and then, `RangeBar` for spans along one day (when the sun is on a bed), and `SplitBar` for parts of a whole (tap water against rainwater).

## Every chart can be read without seeing it

- **Each bar has a spoken sentence** with its day and figure: "Tuesday 3 November, 4 waterings".
- **A picture has one sentence in its place** that says what it adds up to.
- **The same figures are on the page as a list.** This also helps anyone who cannot hit a thin bar.
- **Series differ in shape and name**, not colour alone.

```tsx
<ListGroup>
  {days.map((d) => <ListRow key={d.date} label={d.dayName} value={`${d.count}`} />)}
</ListGroup>
```

## Lists of figures

- **The figure sits on the right, and when it happened on a grey line under the label.** Never chain figures with commas.
- **Several figures a day go in aligned columns**, in a `DayTable`, and each row is read aloud as one sentence.
- **Write zero, in muted text**, in a table of days. An empty page is an `EmptyState`, never a chart of zeros.

```tsx
<ListRow label="Longest gap" value="6 days" detail="From Tue 3 Mar" />
```
