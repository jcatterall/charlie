# Data display

How to show figures and charts so they inform without judging, and can be read by everyone. The components are on [Figures and charts](components/figures-and-charts.md) and [Timeline](components/timeline.md).

## A figure never stands alone

"24" means little. "24, was 19" means something. Put the person's own usual figure, or the period before, beside every figure.

- **The comparison is muted text**, never coloured, because a change is not good or bad by itself.
- **An arrow says which way it moved**, in the same muted colour; an equals sign when the change is too small to matter (within about 5%).
- **Write it short**: "Was 19", "Usually 3 a week".

```tsx
<FigureCard title="Waterings" value="24" unit="this week" comparison="Was 19" direction="up" area="water" />
```

<!-- example: do-dont-figure -->

**Do** show the person's own past as the yardstick. **Don't** show a lone figure, a target the person did not set, or words such as "Good", "Low" or "Behind".

## Compare like with like

- **A period that is not over is compared with earlier periods cut at the same point.** Today so far against earlier days up to the same time, not against whole days.
- **Averages leave out what would skew them**: today, and days with nothing recorded.
- **No comparison without enough history.** With fewer than three whole days, or no earlier period, say so in words.

```tsx
<FigureCard title="Waterings" value="2" unit="so far today"
  comparison={history.days < 3 ? 'Not enough history yet' : `Usually ${usualByNow} by now`} area="water" />
```

## Describe, never advise

A highlight is a fact about a period: what, the figure, and when. "Longest gap, 6 days, in March." It does not say whether that is good, or what to do.

- **Leave a highlight out when it is not notable.**
- **A guess never outranks a fact.** Something estimated is drawn paler (`soft`), worded as a guess ("Around 20:30"), and never larger than what was recorded.
- **Guidance from somewhere else is named and linked**, kept apart from the person's own figures, and never coloured or worded by them.

## One way to write each thing

Decide once how each kind of value is written, write one helper for it, and use it everywhere.

| Value | One way | Not |
|---|---|---|
| A duration | "< 1m", "29m", "2h 44m" | "00:29", "2.7 hours" |
| A moment | "Today, 14:00", "Sun, 20:00", "Tue 24 Nov, 08:30" | "14:00 today", "24/11" |
| An average | "4.9 a day"; one decimal only when it is not zero ("5") | "4.90", "5.0" |
| A comparison | "Was 9.7 a day" | "+12% vs last week" |
| A row in a log | The kind, the value, then detail after a comma: "Watered 250 ml, rainwater" | "Watered: 250ml (rainwater)" |
| A unit | The person's own choice, from one helper | A unit typed into a string |

Figures that change or line up use tabular digits (`variant="number"`), so they do not shift sideways.

## Charts

- **Bars for figures over time.** One bar for each day, or each week over a long run.
- **One scale a chart.** Charts of a day share one axis, midnight to midnight with ticks at 00, 06, 12 and 18, so rows can be read against each other.
- **Tap to read a value.** The tapped bar is named in the band above the bars; nothing floats over them, and there is no "tap to see" hint.
- **Title it with what and how**: "Waterings a day". A range is said once, in the page's title row, and not repeated on each chart.
- **Charts sit on a plain card**, in the area's mark colour, with the area's badge beside the title.
- **A period that is not over keeps its full colour** and gains a dashed outline; something expected is a dashed outline too. A paler block would drop below 3:1.
- **How much is one hue in steps**, with a key that names both ends ("Rarely" to "Often").

```tsx
<Card>
  <Stack gap="sm">
    <Row><MarkBadge area="water" /><Text variant="bodyStrong">Waterings a day</Text></Row>
    <BarChart area="water" average={3.4} bars={bars} />
    <ChartLegend items={[{ label: 'Watered', area: 'water' }, { label: 'Average', mark: 'dash' }]} />
  </Stack>
</Card>
```

## Every chart can be read without seeing it

- **Each bar has a spoken sentence** with its day and figure: "Tuesday 3 November, 4 waterings".
- **A picture has one sentence in its place** that says what it adds up to.
- **The same figures are on the page as a list**, which also serves anyone who cannot hit a thin bar.
- **Series are told apart by shape and name**, not colour alone.

```tsx
<ListGroup>
  {days.map((d) => <ListRow key={d.date} label={d.dayName} value={`${d.count}`} />)}
</ListGroup>
```

## Lists of figures

- **The figure on the right, its when on a grey line under the label.** Never figures chained with commas.
- **Several figures a day go in aligned columns**, each row read aloud as one sentence.
- **Zero is written, in muted text**, when the row is in a table of days. An empty page is an `EmptyState`, never a chart of zeros.

```tsx
<ListRow label="Longest gap" value="6 days" detail="From Tue 3 Mar" />
```
